// Human marketing and essay pages from C4 (allenai/c4, Common Crawl April 2019).
// Every page predates public LLM writing tools. The validation shards are small
// (~39 MB each) and come from the Hugging Face CDN, which does not rate-limit
// the way archive.org does.
//
// Usage: node scripts/corpus/fetch-c4.mjs [--shards 8] [--per-genre 200]
// Writes .corpus/human-c4.jsonl (git-ignored: the texts belong to their authors).
import { createReadStream, createWriteStream, existsSync, mkdirSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createGunzip } from 'zlib';
import { createInterface } from 'readline';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';
import { createHash } from 'crypto';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CACHE = resolve(ROOT, '.corpus/c4');
const OUT = resolve(ROOT, '.corpus/human-c4.jsonl');
const UA = 'd-slop-eval (github.com/jared-the-automator/d-slop)';
const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : d; };
const SHARDS = arg('shards', 8), PER_GENRE = arg('per-genre', 200), MIN_WORDS = 25;

// Content-marketing publishers. Any other company site counts only through a /blog/ path.
const MARKETING_HOSTS = /(^|\.)(hubspot|moz|shopify|mailchimp|hootsuite|semrush|ahrefs|wordstream|neilpatel|copyblogger|contentmarketinginstitute|buffer|sproutsocial|marketo|salesforce|wix|squarespace|constantcontact|optinmonster|crazyegg|unbounce|kissmetrics)\.com$/;
// Opinion and personal-essay publishers, plus hosted personal blogs.
const ESSAY_HOSTS = /(^|\.)(medium\.com|wordpress\.com|blogspot\.com|theatlantic\.com|aeon\.co|newyorker\.com|slate\.com|salon\.com|psychologytoday\.com|thecut\.com|lithub\.com|longreads\.com|theamericanscholar\.org|brainpickings\.org|paulgraham\.com|waitbutwhy\.com|inc\.com|entrepreneur\.com|fastcompany\.com)$/;
// Never a marketing blog, even with /blog/ in the path.
const NOT_MARKETING = /(^|\.)(wordpress\.com|blogspot\.com|medium\.com|tumblr\.com|nytimes\.com|wsj\.com|washingtonpost\.com|theguardian\.com|bbc\.co\.uk|cnn\.com|wikipedia\.org)$/;

export function genreOf(url) {
  let u; try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^www\./, '');
  if (ESSAY_HOSTS.test(host)) return 'essay';
  if (MARKETING_HOSTS.test(host)) return 'marketing';
  if (/\/blog\//.test(u.pathname) && /\.(com|co|io)$/.test(host) && !NOT_MARKETING.test(host)) return 'marketing';
  return null;
}

const wc = s => s.split(/\s+/).filter(Boolean).length;
const rank = s => createHash('sha1').update(s).digest('hex');

async function shard(i) {
  const name = `c4-validation.${String(i).padStart(5, '0')}-of-00008.json.gz`;
  const path = resolve(CACHE, name);
  if (!existsSync(path)) {
    const res = await fetch(`https://huggingface.co/datasets/allenai/c4/resolve/main/en/${name}`, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
    await pipeline(Readable.fromWeb(res.body), createWriteStream(path));
    console.log(`  downloaded ${name}`);
  }
  return path;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(CACHE, { recursive: true });
  const pool = { marketing: [], essay: [] };
  for (let i = 0; i < SHARDS; i++) {
    const rl = createInterface({ input: createReadStream(await shard(i)).pipe(createGunzip()) });
    for await (const line of rl) {
      const d = JSON.parse(line);
      const genre = genreOf(d.url);
      if (!genre) continue;
      // C4 keeps one paragraph per line.
      const blocks = d.text.split('\n').map(s => s.trim()).filter(s => wc(s) >= MIN_WORDS);
      if (blocks.length) pool[genre].push({ id: `c4:${rank(d.url).slice(0, 16)}`, genre, source: d.url, date: d.timestamp, blocks, r: rank(d.url) });
    }
  }
  const docs = [];
  for (const [genre, list] of Object.entries(pool)) {
    // Deterministic sample, at most 3 pages per host, so one site cannot dominate a genre.
    const perHost = new Map();
    const picked = list.sort((a, b) => (a.r < b.r ? -1 : 1)).filter(d => {
      const h = new URL(d.source).hostname.replace(/^www\./, '');
      const n = perHost.get(h) ?? 0;
      if (n >= 3) return false;
      perHost.set(h, n + 1);
      return true;
    }).slice(0, PER_GENRE);
    console.log(`  ${genre}: ${list.length} candidate pages, kept ${picked.length} from ${new Set(picked.map(d => new URL(d.source).hostname)).size} hosts`);
    docs.push(...picked.map(({ r, ...d }) => d));
  }
  writeFileSync(OUT, docs.map(d => JSON.stringify(d)).join('\n') + '\n');
  console.log(`Wrote ${docs.length} C4 pages to ${OUT}`);
}
