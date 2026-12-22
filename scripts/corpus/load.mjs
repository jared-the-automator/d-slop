import { readFileSync, readdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createHash } from 'crypto';
import { blocksFromMarkdown } from './blocks.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** Deterministic half split: 'calib' docs tune weights, 'test' docs measure them. */
export function splitOf(id) {
  return createHash('sha1').update(id).digest()[0] % 2 === 0 ? 'calib' : 'test';
}

export function loadCorpus({ split = 'all' } = {}) {
  const humanPath = resolve(ROOT, '.corpus/human.jsonl');
  if (!existsSync(humanPath)) throw new Error('Missing .corpus/human.jsonl. Run: node scripts/corpus/fetch-human.mjs');
  const human = readFileSync(humanPath, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
  const ai = [];
  const dir = resolve(ROOT, 'corpus/ai');
  for (const f of existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.jsonl')) : []) {
    for (const l of readFileSync(resolve(dir, f), 'utf8').split('\n').filter(Boolean)) {
      const d = JSON.parse(l);
      ai.push({ ...d, blocks: blocksFromMarkdown(d.text) });
    }
  }
  const pick = docs => (split === 'all' ? docs : docs.filter(d => splitOf(d.id) === split));
  return { human: pick(human), ai: pick(ai.filter(d => d.blocks.length)) };
}
