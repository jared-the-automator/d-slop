import { describe, it, expect } from 'vitest';
import { sanitizePhrase, junkReason, prefilter, corpusGate, stalePhrases, parseJsonArray } from '../../../scripts/lib/candidate-gate.mjs';
import { buildIndex } from '../../../scripts/lib/term-stats.mjs';

describe('prefilter', () => {
  it('normalizes quotes and case', () => {
    expect(sanitizePhrase('  You’re Absolutely   "Right" ')).toBe("you're absolutely right");
  });
  it.each([
    ['segoe ui', /segoe/],
    ['the introduction addresses the readers specific problem.', /full sentence/],
    ['visit www.example.com', /www/],
    ['founded in 2019', /\\d/],
    ['they re', /contraction fragment/],
  ])('rejects %s', (phrase, why) => {
    expect(junkReason(phrase)).toMatch(why);
  });
  it('keeps a real tell', () => {
    expect(junkReason("you're absolutely right")).toBeNull();
  });
  it('merges duplicates across files and drops live phrases', () => {
    const { kept, rejected } = prefilter(
      [[{ phrase: 'Gently push back', occurrences: 2 }, { phrase: 'delve into' }], [{ phrase: 'gently push back', occurrences: 1 }]],
      ['delve into'],
    );
    expect(kept).toEqual([{ phrase: 'gently push back', source: undefined, occurrences: 3 }]);
    expect(rejected[0].why).toBe('already in rules');
  });
});

describe('corpus gate', () => {
  const filler = Array.from({ length: 20 }, (_, i) => ({ id: 'f' + i, blocks: ['plain filler text number ' + i] }));
  const human = [...filler, { id: 'h1', blocks: ['we went to the shop and bought bread for the week ahead'] }, { id: 'h2', blocks: ['the shop was closed so we went home'] }];
  const ai = [
    { id: 'a1', model: 'm1', genre: 'forum', blocks: ['great question! here is a quick answer'] },
    { id: 'a2', model: 'm2', genre: 'email', blocks: ['great question! the short version is this'] },
    { id: 'a3', model: 'm1', genre: 'howto', blocks: ['great question! let me explain'] },
    { id: 'a4', model: 'm2', genre: 'forum', blocks: ['we went to the shop'] },
    { id: 'a5', model: 'm1', genre: 'marketing', blocks: ['grow your sales today'] },
    { id: 'a6', model: 'm2', genre: 'marketing', blocks: ['your sales team will thank you'] },
    { id: 'a7', model: 'm1', genre: 'marketing', blocks: ['your sales numbers'] },
  ];
  const index = buildIndex({ human, ai });

  it('accepts a phrase that only AI uses across models', () => {
    const r = corpusGate(index, [{ phrase: 'great question' }]);
    expect(r.phrases.map(s => s.phrase)).toEqual(['great question']);
  });
  it('rejects a phrase found in one genre only', () => {
    const r = corpusGate(index, [{ phrase: 'your sales' }]);
    expect(r.rejected.map(s => s.why)).toEqual(['too few genres']);
  });
  it('rejects a phrase humans use as often', () => {
    const r = corpusGate(index, [{ phrase: 'the shop' }]);
    expect(r.phrases).toEqual([]);
  });
  it('marks a live phrase stale when humans use it as often as AI', () => {
    const big = buildIndex({ human: [{ id: 'h', blocks: ['the shop', 'the shop', 'the shop', 'x'] }], ai });
    expect(stalePhrases(big, ['the shop', 'great question']).map(s => s.phrase)).toEqual(['the shop']);
  });
});

describe('parseJsonArray', () => {
  it('reads an array inside prose', () => expect(parseJsonArray('Here: [true, false]')).toEqual([true, false]));
  it('fails closed on garbage', () => expect(parseJsonArray('[true, fal')).toBeNull());
});
