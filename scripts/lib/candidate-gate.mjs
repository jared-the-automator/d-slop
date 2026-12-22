// Pure helpers for validate.mjs: candidate cleanup, junk filtering and the corpus evidence gate.
import { stats, weightFromRatio } from './term-stats.mjs';

export function sanitizePhrase(phrase) {
  return String(phrase)
    .replace(/[‘’]/g, "'")
    .replace(/[\n\r\t"\\{}<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 80);
}

const JUNK = [
  /https?:|www\.|\.com\b/,                    // URLs
  /\b(segoe|helvetica|arial|roboto|sans-serif|monospace|px|rem|rgba?)\b/, // CSS / font stacks
  /[{}<>=@#|$%]/,                              // code, markup, handles
  /\d{3,}/,                                    // years, prices, ids
  /^(click|sign|subscribe|log ?in|share|follow|read more|cookie)/, // page chrome
];

/** Returns a reason string when a candidate is junk, otherwise null. */
export function junkReason(phrase) {
  const words = phrase.split(' ').filter(Boolean);
  if (phrase.length < 3) return 'too short';
  if (!/[a-z]/.test(phrase)) return 'no letters';
  if (words.length > 8) return 'too long';
  // "they re" is a tokenizer artifact: the apostrophe was stripped, so it never matches page text.
  if (/(^|\s)(re|s|t|ve|ll|d|m)(\s|$)/.test(phrase)) return 'contraction fragment';
  if (words.length > 5 && /[.!?]$/.test(phrase) && !/[!?]$/.test(phrase)) return 'full sentence';
  for (const re of JUNK) if (re.test(phrase)) return `matches ${re}`;
  return null;
}

/** Merge candidate lists, drop junk and phrases the rules already carry. */
export function prefilter(candidateLists, existing) {
  const have = new Set([...existing].map(sanitizePhrase));
  const seen = new Map();
  const rejected = [];
  for (const list of candidateLists) {
    for (const c of list) {
      const phrase = sanitizePhrase(c.phrase);
      const why = have.has(phrase) ? 'already in rules' : junkReason(phrase);
      if (why) { rejected.push({ phrase, why }); continue; }
      const prev = seen.get(phrase);
      if (prev) prev.occurrences += c.occurrences ?? 1;
      else seen.set(phrase, { phrase, source: c.source, occurrences: c.occurrences ?? 1 });
    }
  }
  return { kept: [...seen.values()], rejected };
}

// minAiGenres: a tell shows up across kinds of writing. A phrase found in one genre is that
// genre's topic vocabulary ("your sales"), and the human corpus has no marketing pages to reject it.
export const GATE = { minAiDocs: 3, minAiModels: 2, minAiGenres: 3, minRatio: 8, maxHumanRate: 0.001, minVocabAiDocs: 5 };

/**
 * Corpus evidence gate. Multi-word phrases become legacy phrases (substring match).
 * Single words become engine2 vocab terms with a weight from their AI/human ratio.
 */
export function corpusGate(index, candidates, gate = GATE) {
  const phrases = [], vocab = [], rejected = [];
  for (const c of candidates) {
    const single = !c.phrase.includes(' ');
    const s = stats(index, c.phrase, single ? 'term' : 'substring');
    if (s.aiModels < gate.minAiModels) { rejected.push({ ...s, why: 'too few models' }); continue; }
    if (s.aiGenres < gate.minAiGenres) { rejected.push({ ...s, why: 'too few genres' }); continue; }
    if (single) {
      const weight = weightFromRatio(s.ratio);
      if (s.aiDocs >= gate.minVocabAiDocs && weight >= 0.25 && s.humanRate <= gate.maxHumanRate * 5) vocab.push({ ...s, weight });
      else rejected.push({ ...s, why: 'weak vocab evidence' });
    } else if (s.aiDocs >= gate.minAiDocs && s.ratio >= gate.minRatio && s.humanRate <= gate.maxHumanRate) {
      phrases.push(s);
    } else {
      rejected.push({ ...s, why: 'weak phrase evidence' });
    }
  }
  return { phrases, vocab, rejected };
}

/** A live phrase is stale when the human corpus uses it about as often as AI does. */
export function stalePhrases(index, phrases) {
  return phrases
    .map(p => stats(index, p, 'substring'))
    .filter(s => s.humanBlocks >= 3 && s.ratio < 1.5);
}

/** Parse a JSON array from model text. Returns null on any failure (fail closed). */
export function parseJsonArray(text) {
  const m = String(text).match(/\[[\s\S]*\]/);
  if (!m) return null;
  try {
    const v = JSON.parse(m[0]);
    return Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}
