// Fetches the human eval corpus listed in config/eval-human-sources.json into
// .corpus/human.jsonl (git-ignored: the texts belong to their authors).
// Every source predates 2022-01-01, before public chat-model access.
// Usage: node scripts/corpus/fetch-human.mjs [--min-docs N] [--wayback]
// Marketing and essay pages come from C4 (fetch-c4.mjs). archive.org rate-limits
// hard enough to stall CI for hours, so the Wayback manifest runs only with --wayback.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { blocksFromHtml } from './blocks.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = resolve(ROOT, '.corpus/human.jsonl');
const UA = { 'User-Agent': 'd-slop-eval/1.0 (+https://github.com/jared-the-automator/d-slop)' };
const manifest = JSON.parse(readFileSync(resolve(ROOT, 'config/eval-human-sources.json'), 'utf8'));
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(url, as = 'text') {
  for (let i = 1; i <= 4; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60000) });
      if (r.ok) return as === 'json' ? await r.json() : await r.text();
      if (r.status === 404) return null;
      // archive.org and Wikimedia answer 429 when a client is too fast; wait long before the next try.
      if (r.status === 429) { console.warn(`  429 from ${new URL(url).host}; waiting`); await sleep(60000 * i); continue; }
    } catch { /* retry */ }
    await sleep(5000 * i);
  }
  return null;
}

const docs = [];
const prior = new Map();
if (existsSync(OUT)) for (const l of readFileSync(OUT, 'utf8').split('\n').filter(Boolean)) { const d = JSON.parse(l); prior.set(d.id, d); }
const keep = d => { if (d.blocks.length) docs.push(d); };

function checkpoint(label) {
  mkdirSync(dirname(OUT), { recursive: true });
  // Keep prior docs that this run has not reached yet, so an interrupted run loses nothing.
  const ids = new Set(docs.map(d => d.id));
  const all = [...docs, ...[...prior.values()].filter(d => !ids.has(d.id))];
  writeFileSync(OUT, all.map(d => JSON.stringify(d)).join('\n') + '\n');
  console.log(`  saved after ${label}: ${docs.length} docs`);
}

async function pool(items, n, fn) {
  const q = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); }));
}

const waybackGroups = new Map();
for (const s of manifest.sources) {
  if (s.type === 'wayback') {
    if (!waybackGroups.has(s.prefix)) waybackGroups.set(s.prefix, []);
    waybackGroups.get(s.prefix).push(s);
  }
}

// Wikipedia and Wikinews revisions
for (const [type, host] of [['wikipedia', 'en.wikipedia.org'], ['wikinews', 'en.wikinews.org']]) {
  await pool(manifest.sources.filter(s => s.type === type), 2, async s => {
    const id = `${type}:${s.oldid}`;
    if (prior.has(id)) return keep(prior.get(id));
    const j = await get(`https://${host}/w/api.php?action=parse&format=json&oldid=${s.oldid}&prop=text&formatversion=2`, 'json');
    if (j?.parse?.text) keep({ id, genre: s.genre, source: `https://${host}/w/index.php?oldid=${s.oldid}`, blocks: blocksFromHtml(j.parse.text) });
    await sleep(500);
  });
}

// Hacker News comments (official API)
const hn = manifest.sources.find(s => s.type === 'hn');
await pool(hn?.ids ?? [], 8, async itemId => {
  const id = `hn:${itemId}`;
  if (prior.has(id)) return keep(prior.get(id));
  const j = await get(`https://hacker-news.firebaseio.com/v0/item/${itemId}.json`, 'json');
  if (j?.text) keep({ id, genre: 'forum', source: `https://news.ycombinator.com/item?id=${itemId}`, blocks: blocksFromHtml(`<p>${j.text.replace(/<p>/g, '</p><p>')}</p>`) });
});

// Stack Exchange answers
for (const s of manifest.sources.filter(x => x.type === 'stackexchange')) {
  const todo = s.ids.filter(a => !prior.has(`se:${s.site}:${a}`));
  for (const a of s.ids.filter(a => prior.has(`se:${s.site}:${a}`))) keep(prior.get(`se:${s.site}:${a}`));
  if (!todo.length) continue;
  const j = await get(`https://api.stackexchange.com/2.3/answers/${todo.join(';')}?site=${s.site}&filter=withbody&pagesize=100`, 'json');
  for (const a of j?.items ?? []) keep({ id: `se:${s.site}:${a.answer_id}`, genre: s.genre, source: `https://${s.site}.stackexchange.com/a/${a.answer_id}`, blocks: blocksFromHtml(a.body) });
  await sleep(500);
}

// Wayback snapshots: take the first `want` usable pages per prefix.
// The archive rate-limits hard, so requests run one at a time and progress is saved after each prefix.
checkpoint('fast sources');
if (process.argv.includes('--wayback')) await pool([...waybackGroups.entries()], 1, async ([prefix, group]) => {
  let got = 0;
  for (const s of group) {
    if (got >= s.want) break;
    const id = `wayback:${s.ts}:${s.url}`;
    let d = prior.get(id);
    if (!d) {
      const html = await get(`https://web.archive.org/web/${s.ts}id_/${s.url}`);
      d = html ? { id, genre: s.genre, source: `https://web.archive.org/web/${s.ts}/${s.url}`, blocks: blocksFromHtml(html).slice(0, 40) } : null;
      await sleep(5000);
    }
    if (d && d.blocks.length >= 3) { keep(d); got++; }
  }
  checkpoint(`${prefix} (${got} pages)`);
});

checkpoint('done');
const blocks = docs.reduce((n, d) => n + d.blocks.length, 0);
const byGenre = {};
for (const d of docs) byGenre[d.genre] = (byGenre[d.genre] ?? 0) + d.blocks.length;
console.log(`human corpus: ${docs.length} docs, ${blocks} blocks`, byGenre);

// Fail closed: a short corpus would make the false-positive gate look better than it is.
const minIdx = process.argv.indexOf('--min-docs');
const minDocs = minIdx > 0 ? Number(process.argv[minIdx + 1]) : 0;
if (docs.length < minDocs) {
  console.error(`Only ${docs.length} docs fetched; need ${minDocs}. Refusing to continue.`);
  process.exit(1);
}
