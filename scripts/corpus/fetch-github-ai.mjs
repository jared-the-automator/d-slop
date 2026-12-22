// Current frontier-model prose from public GitHub pull requests, labelled by the
// tool's own automatic attribution:
//   claude  - PR bodies that end "Generated with [Claude Code]"
//   gemini  - "Summary of Changes" posts by gemini-code-assist[bot]
//   gpt     - PR bodies from Codex cloud tasks (chatgpt.com/codex/tasks)
// Copilot review bodies were dropped: in Dec 2026 most say the requester ran out of review quota.
// The texts belong to their repos, so the output stays in git-ignored .corpus/ai.
//
// Usage:
//   node scripts/corpus/fetch-github-ai.mjs --discover   search, write config/eval-github-ai.json
//   node scripts/corpus/fetch-github-ai.mjs              fetch up to --per-source 100 PRs per source into .corpus/ai/github.jsonl
//                                                        (resumes from .part; 100 keeps a cold CI run under 1000 req/h)
// Needs the gh CLI with a token (GITHUB_TOKEN in Actions).
import { execFileSync } from 'child_process';
import { readFileSync, writeFileSync, appendFileSync, rmSync, mkdirSync, existsSync } from 'fs';
import { createHash } from 'crypto';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { blocksFromMarkdown } from './blocks.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST = resolve(ROOT, 'config/eval-github-ai.json');
const OUT = resolve(ROOT, '.corpus/ai/github.jsonl');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function gh(path, params = {}) {
  const args = ['api', '-X', 'GET', path, ...Object.entries(params).flatMap(([k, v]) => ['-f', `${k}=${v}`])];
  for (let attempt = 1; attempt <= 4; attempt++) {
    try { return JSON.parse(execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] })); }
    catch (e) {
      if (attempt === 4) throw e;
      execFileSync('sleep', [String(30 * attempt)]);
    }
  }
}

const SOURCES = {
  claude: { q: '"Generated with [Claude Code]" is:pr is:public', kind: 'body' },
  codex: { q: '"chatgpt.com/codex/tasks" is:pr is:public', kind: 'body', family: 'gpt' },
  // Gemini posts its summary as a review body headed "## Code Review" (Dec 2026); older PRs use "Summary of Changes".
  gemini: { q: 'commenter:gemini-code-assist[bot] is:pr is:public', kind: 'bot', bot: 'gemini-code-assist[bot]', marker: /^#+ *(code review|summary of changes)/im },
};

/** Strip the attribution, checklists, tables and links so only the model's prose is scored. */
export function cleanBody(md) {
  return md
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^.*(Generated with \[?Claude Code|Co-Authored-By:|chatgpt\.com\/codex\/tasks).*$/gim, '')
    .replace(/^\s*[-*] \[[ xX]\].*$/gm, '')
    .replace(/<details>[\s\S]*?<\/details>/g, '')
    .replace(/<[^>]+>/g, '');
}

// Some attributed PRs are written in Portuguese, Norwegian and other languages. The scorer is English-only.
const STOPWORDS = new Set('the and to of a in is that for it with as on this be are by or an not you your can will from at'.split(' '));
export function englishShare(text) {
  const w = text.toLowerCase().match(/[a-zà-ÿ]+/g) ?? [];
  return w.filter(x => STOPWORDS.has(x)).length / Math.max(w.length, 1);
}

async function discover(perDay) {
  const entries = [];
  for (const [name, src] of Object.entries(SOURCES)) {
    for (let day = 1; day <= 21; day++) {
      const d = `2026-12-${String(day).padStart(2, '0')}`;
      const res = gh('search/issues', { q: `${src.q} created:${d}`, per_page: perDay, sort: 'created' });
      for (const it of res.items ?? []) entries.push({ source: name, url: it.html_url, api: it.pull_request?.url, created: it.created_at });
      await sleep(2500);
    }
    console.log(`  ${name}: ${entries.filter(e => e.source === name).length} PRs`);
  }
  writeFileSync(MANIFEST, JSON.stringify({ built: new Date().toISOString().slice(0, 10), entries }, null, 1) + '\n');
}

function textFor(e) {
  const src = SOURCES[e.source];
  if (src.kind === 'body') return gh(e.api).body ?? '';
  const issue = e.api.replace('/pulls/', '/issues/');
  const posts = [...gh(`${issue}/comments`, { per_page: 100 }), ...gh(`${e.api}/reviews`, { per_page: 100 })];
  return posts.filter(p => p.user?.login === src.bot && src.marker.test(p.body ?? '')).map(p => p.body).join('\n\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes('--discover')) await discover(Number(process.argv[process.argv.indexOf('--per-day') + 1]) || 8);
  if (existsSync(OUT) && !process.argv.includes('--discover') && !process.argv.includes('--refresh')) {
    console.log(`${OUT} exists; pass --refresh to fetch again.`);
    process.exit(0);
  }
  if (!existsSync(MANIFEST)) throw new Error('Missing config/eval-github-ai.json. Run with --discover.');
  mkdirSync(dirname(OUT), { recursive: true });
  // Progress goes to a .part file line by line, so an interrupted run resumes where it stopped.
  const PART = OUT + '.part';
  const done = new Map();
  if (existsSync(PART)) for (const l of readFileSync(PART, 'utf8').split('\n').filter(Boolean)) { const r = JSON.parse(l); done.set(r.url, r.doc); }
  const perSource = Number(process.argv[process.argv.indexOf('--per-source') + 1]) || 100;
  const rank = s => createHash('sha1').update(s).digest('hex');
  const { entries: all } = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const entries = Object.keys(SOURCES).flatMap(src => all.filter(e => e.source === src).sort((a, b) => rank(a.url).localeCompare(rank(b.url))).slice(0, perSource));
  for (const [i, e] of entries.entries()) {
    if (done.has(e.url)) continue;
    let doc = null;
    try {
      const text = cleanBody(textFor(e));
      if (blocksFromMarkdown(text).length && englishShare(text) >= 0.08) {
        const family = SOURCES[e.source].family ?? e.source;
        doc = { id: `github:${e.url.replace('https://github.com/', '')}`, model: `${e.source} (${e.created.slice(0, 7)})`, family, genre: 'pr', variant: 'plain', source: e.url, text };
      }
    } catch (err) { console.warn(`  skip ${e.url}: ${String(err.message).slice(0, 80)}`); continue; }
    done.set(e.url, doc);
    appendFileSync(PART, JSON.stringify({ url: e.url, doc }) + '\n');
    if (i % 50 === 49) console.log(`  ${i + 1}/${entries.length}`);
    await sleep(100);
  }
  const docs = entries.map(e => done.get(e.url)).filter(Boolean);
  writeFileSync(OUT, docs.map(d => JSON.stringify(d)).join('\n') + '\n');
  rmSync(PART, { force: true });
  const fam = {};
  for (const d of docs) fam[d.model] = (fam[d.model] ?? 0) + 1;
  console.log(`Wrote ${docs.length} PR texts to ${OUT}`, fam);
}
