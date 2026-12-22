// Generates the AI side of the eval corpus from current models.
// Usage: node scripts/corpus/generate-ai.mjs <providerName>
// Providers come from GEN_PROVIDERS (JSON): [{name, url, key, model, concurrency, delayMs, humanize: 'all'|'half'|'none'}]
// Output: corpus/ai/<name>.jsonl, appended and resumable (existing ids are skipped).
import { appendFileSync, existsSync, readFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { allPrompts, HUMANIZE_SUFFIX } from './prompts.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const providers = JSON.parse(process.env.GEN_PROVIDERS ?? '[]');
const p = providers.find(x => x.name === process.argv[2]);
if (!p) { console.error('unknown provider', process.argv[2]); process.exit(1); }

mkdirSync(resolve(ROOT, 'corpus/ai'), { recursive: true });
const out = resolve(ROOT, `corpus/ai/${p.name}.jsonl`);
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l).id) : []);

const jobs = [];
for (const q of allPrompts()) {
  jobs.push({ ...q, variant: 'plain', id: `${p.name}:${q.genre}:${q.idx}:plain` });
  const h = p.humanize === 'all' || (p.humanize === 'half' && q.idx % 2 === 0);
  if (h) jobs.push({ ...q, variant: 'humanized', prompt: q.prompt + HUMANIZE_SUFFIX, id: `${p.name}:${q.genre}:${q.idx}:humanized` });
}
const todo = jobs.filter(j => !done.has(j.id));
console.log(`${p.name}: ${todo.length} of ${jobs.length} to generate`);

const sleep = ms => new Promise(r => setTimeout(r, ms));
const stripThinking = s => s.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

async function gen(job) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(p.url, {
        method: 'POST', signal: AbortSignal.timeout(240000),
        headers: { Authorization: `Bearer ${p.key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: p.model, max_tokens: 2500, temperature: 0.8, messages: [{ role: 'user', content: job.prompt }], ...(p.extra ?? {}) }),
      });
      const j = await r.json();
      const text = stripThinking(j.choices?.[0]?.message?.content ?? '');
      if (r.ok && text.split(/\s+/).length >= 40) {
        appendFileSync(out, JSON.stringify({ id: job.id, model: p.model, genre: job.genre, topic: job.topic, variant: job.variant, text }) + '\n');
        console.log(`  ok ${job.id} (${text.split(/\s+/).length} words)`);
        return;
      }
      console.warn(`  retry ${job.id}: HTTP ${r.status} ${JSON.stringify(j).slice(0, 120)}`);
    } catch (e) { console.warn(`  retry ${job.id}: ${e.message}`); }
    await sleep(5000 * attempt);
  }
  console.warn(`  FAILED ${job.id}`);
}

const queue = [...todo];
await Promise.all(Array.from({ length: p.concurrency ?? 2 }, async () => {
  while (queue.length) { await gen(queue.shift()); if (p.delayMs) await sleep(p.delayMs); }
}));
console.log(`${p.name}: done`);
