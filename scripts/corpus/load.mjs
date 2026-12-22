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

/**
 * True when a doc belongs to the named split. 'calib-a' and 'calib-b' halve the
 * calibration split, so a tuning choice can be checked on calib-b without using test.
 */
export function inSplit(id, split) {
  if (split === 'all') return true;
  const h = createHash('sha1').update(id).digest();
  const half = h[0] % 2 === 0 ? 'calib' : 'test';
  if (split === 'calib-a' || split === 'calib-b') return half === 'calib' && (h[1] % 2 === 0) === (split === 'calib-a');
  return half === split;
}

export function loadCorpus({ split = 'all' } = {}) {
  const humanPath = resolve(ROOT, '.corpus/human.jsonl');
  if (!existsSync(humanPath)) throw new Error('Missing .corpus/human.jsonl. Run: node scripts/corpus/fetch-human.mjs');
  // human.jsonl plus any extra human source (human-c4.jsonl), all git-ignored.
  const human = readdirSync(resolve(ROOT, '.corpus')).filter(f => /^human(-[\w-]+)?\.jsonl$/.test(f)).sort()
    .flatMap(f => readFileSync(resolve(ROOT, '.corpus', f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)));
  const ai = [];
  // corpus/ai is committed (our own generations, CC BY-SA samples). .corpus/ai holds
  // downloaded model output whose terms forbid redistribution (LMArena).
  const files = ['corpus/ai', '.corpus/ai'].map(d => resolve(ROOT, d)).filter(existsSync)
    .flatMap(d => readdirSync(d).filter(f => f.endsWith('.jsonl')).map(f => resolve(d, f)));
  for (const f of files) {
    for (const l of readFileSync(f, 'utf8').split('\n').filter(Boolean)) {
      const d = JSON.parse(l);
      ai.push({ ...d, blocks: blocksFromMarkdown(d.text) });
    }
  }
  const pick = docs => docs.filter(d => inSplit(d.id, split));
  return { human: pick(human), ai: pick(ai.filter(d => d.blocks.length)) };
}
