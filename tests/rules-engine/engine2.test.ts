import { describe, it, expect } from 'vitest';
import { structureCounts, termHits, scoreEngine2 } from '../../src/lib/rules-engine/engine2';
import { score, scoreLegacy } from '../../src/lib/rules-engine/scorer';
import type { Rules, Engine2Config } from '../../src/lib/rules-engine/types';

const ENGINE2: Engine2Config = {
  minFamilies: 2,
  familyFloor: 0.5,
  families: {
    vocab: { weight: 0.3, minDistinct: 2, densityCap: 2, terms: [{ term: 'delve', weight: 1 }, { term: 'tapestry', weight: 1 }, { term: 'underscor*', weight: 0.8 }] },
    phrases: { weight: 0.2, perHit: 0.5 },
    structure: { weight: 0.25, cap: 1.2, patterns: { notJustBut: 0.5, copulaAvoid: 0.4, significanceTail: 0.6, legacyPuffery: 0.6, ruleOfThree: 0.3, rhetoricalReveal: 0.8, noNoJust: 0.8, emojiBullet: 0.5 } },
    chatbot: { weight: 0.3, standaloneAt: 1, phrases: [{ term: 'as an ai language model', weight: 1 }, { term: 'i hope this helps', weight: 0.6 }] },
    rhythm: { weight: 0.1, uniformityThreshold: 0.35, minSentences: 3 },
    punctuation: { weight: 0.05, densityThreshold: 0.04 },
    closers: { weight: 0.05 },
    lists: { weight: 0.05, varianceThreshold: 0.25 },
  },
};

const RULES: Rules = {
  version: 5,
  threshold: 0.2,
  signals: {
    phraseMatch: { weight: 0.3, phrases: ['in today\'s fast-paced world'] },
    burstiness: { weight: 0.15, uniformityThreshold: 0.35 },
    punctuationDensity: { weight: 0.1, densityThreshold: 0.04 },
    listUniformity: { weight: 0.1, varianceThreshold: 0.25 },
    conclusionMarkers: { weight: 0.1, markers: ['in conclusion'] },
  },
  engine2: ENGINE2,
};

const words = (t: string) => t.split(/\s+/).filter(Boolean).length;

describe('structure patterns', () => {
  it.each([
    ['notJustBut', 'This is not just a tool but a whole new way of working.'],
    ['copulaAvoid', 'The museum serves as a reminder of the past and boasts a large garden.'],
    ['significanceTail', 'The bridge opened in 1932, highlighting its role in regional trade.'],
    ['legacyPuffery', 'The festival stands as a testament to the town and plays a vital role in its economy.'],
    ['rhetoricalReveal', 'We tried everything. The result? A faster build.'],
    ['noNoJust', 'No fluff, no filler, just results.'],
    ['emojiBullet', '🚀 Faster builds for every team'],
    ['labelOpener', 'Key takeaway: Start with the smallest change that works.'],
  ])('detects %s', (name, text) => {
    expect(structureCounts(text)[name]).toBeGreaterThan(0);
  });

  it('counts rule of three only from the second triad', () => {
    expect(structureCounts('We sell apples, pears, and plums.').ruleOfThree ?? 0).toBe(0);
    expect(structureCounts('It is fast, cheap, and simple. It is clean, quiet, and safe.').ruleOfThree).toBe(1);
  });

  it('ignores clock times and lowercase text after a colon', () => {
    expect(structureCounts('At 3:45 the train left the station.').labelOpener ?? 0).toBe(0);
    expect(structureCounts('Note: the shop is closed on Mondays.').labelOpener ?? 0).toBe(0);
  });

  it('leaves plain human prose alone', () => {
    const text = 'I fixed the leak under the sink last night. The washer was worn flat, so I swapped it and tightened the nut a quarter turn.';
    const counts = structureCounts(text);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(0);
  });
});

describe('term matching', () => {
  it('matches a trailing wildcard as the rest of a word', () => {
    expect(termHits('This underscores the point and it underscored it again.', ENGINE2.families.vocab.terms).distinct).toBe(1);
  });
  it('does not match inside other words', () => {
    expect(termHits('The delvers left.', ENGINE2.families.vocab.terms).distinct).toBe(0);
  });
});

describe('scoreEngine2', () => {
  const pad = ' The team met on Tuesday to review the numbers and agreed to meet again next week with a short update for everyone.';

  it('does not flag on one family alone', () => {
    const text = 'We delve into the tapestry of ideas and delve further into the tapestry again.' + pad;
    const r = scoreEngine2(text, words(text), { ...RULES, engine2: ENGINE2 });
    expect(r.signals.find(s => s.name === 'vocab')!.score).toBeGreaterThanOrEqual(0.5);
    expect(r.flagged).toBe(false);
  });

  it('flags when two families agree', () => {
    const text = 'We delve into the tapestry of local food. The market serves as a hub and boasts a long history, highlighting its role in town life.' + pad;
    const r = scoreEngine2(text, words(text), { ...RULES, engine2: ENGINE2 });
    expect(r.flagged).toBe(true);
  });

  it('flags a chatbot leftover on its own', () => {
    const text = 'As an AI language model, I cannot browse the internet, but here is a summary of what I know about the topic you asked about.' + pad;
    const r = scoreEngine2(text, words(text), { ...RULES, engine2: ENGINE2 });
    expect(r.flagged).toBe(true);
  });

  it('routes score() through engine2 only when the rules carry it', () => {
    const text = 'As an AI language model, I cannot browse the internet, but here is a summary of what I know about the topic you asked about.' + pad;
    expect(score(text, RULES).signals.map(s => s.name)).toContain('chatbot');
    expect(scoreLegacy(text, RULES).signals.map(s => s.name)).not.toContain('chatbot');
  });
});

describe('apostrophes', () => {
  it('matches curly and straight apostrophes alike', () => {
    const terms = [{ term: "you're absolutely right", weight: 1 }];
    expect(termHits('You’re absolutely right about that.', terms).distinct).toBe(1);
    expect(termHits("You're absolutely right about that.", terms).distinct).toBe(1);
  });
});
