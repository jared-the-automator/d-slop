import type { Engine2Config, Rules, SignalScore, TextScore, WeightedTerm } from './types';
import {
  phraseMatchScore,
  sentenceUniformityScore,
  punctuationDensityScore,
  listUniformityScore,
  conclusionMarkerScore,
} from './signals';

// ---------------------------------------------------------------------------
// Structural patterns from Wikipedia:Signs of AI writing (WP:AIPARALLEL,
// WP:AINOCOPULA, WP:RO3, WP:AIWEASEL, "Superficial analyses", WP:AIEMOJI).
// The patterns are code; remote rules only set their weights.
// ---------------------------------------------------------------------------
export const STRUCTURE_PATTERNS: Record<string, RegExp> = {
  // "not just X, but (also) Y" / "not only X but Y"
  notJustBut: /\bnot (?:just|only|merely|simply) [^.!?;]{1,80}?\bbut\b/gi,
  // "it's not X, it's Y" / "this isn't X — it's Y" / "is not about X. It's about Y"
  notXItsY: /\b(?:it'?s|it is|this is|that'?s|that is|isn'?t|is not|aren'?t|are not|wasn'?t|was not)(?: not)? (?:just |only |really |about )?[^.!?;]{1,60}?[,;:—–-]\s*(?:it'?s|it is|they'?re|they are|but rather)\b/gi,
  notXSentenceY: /\b(?:isn'?t|is not|wasn'?t|was not|it'?s not|this is not|that'?s not) (?:just |only |really |about )?[^.!?]{1,50}[.!?]\s+(?:It'?s|It is|This is|That'?s|They'?re) (?:about )?/g,
  // "no X, no Y, just Z"
  noNoJust: /\bno [^.,;!?]{1,30}, no [^.,;!?]{1,30}(?:,|\s—|\s-)?\s*(?:just|only|simply)\b/gi,
  // Sentence-initial "Rather than ..." (the reversed form the guide notes in recent output)
  ratherThanOpener: /(?:^|[.!?]\s+)Rather than\b/g,
  // "The result? ..." rhetorical reveal
  rhetoricalReveal: /(?:^|[.!?]\s+)(?:The|And the|But the|Here'?s the) (?:result|catch|kicker|twist|best part|answer|truth|problem|reality|secret|takeaway|difference|real question)\?/gi,
  // Copula avoidance: "serves as a", "stands as a", "boasts a"
  copulaAvoid: /\b(?:serves|served|stands|stood|functions|acts) as (?:a|an|the)\b|\bboasts (?:a|an|the|over|more|\d)/gi,
  // Trailing "-ing" significance clause: ", highlighting its ..."
  significanceTail: /, (?:highlighting|underscoring|emphasizing|emphasising|showcasing|reflecting|demonstrating|reinforcing|solidifying|cementing|symbolizing|illustrating|marking|signaling|signalling|contributing to|ensuring|fostering|cultivating|enhancing) (?:its|their|the|a|an|his|her|this|both|how|that)\b/gi,
  // Puffery about significance and legacy
  legacyPuffery: /\b(?:a (?:true |powerful |lasting )?testament to|(?:plays?|played|playing) an? (?:vital|crucial|pivotal|key|significant|important|central|essential) role|enduring (?:legacy|appeal|influence)|(?:rich|vibrant) (?:history|heritage|tapestry|cultural)|deeply rooted|continues? to (?:shape|inspire|captivate|resonate|thrive)|left an indelible|indelible mark|stands? as a (?:symbol|reminder|beacon))/gi,
  // Vague attributions: "experts say", "observers note"
  vagueAttribution: /\b(?:experts|observers|critics|analysts|industry (?:experts|observers|reports)|some (?:critics|experts|scholars)) (?:say|note|argue|suggest|believe|have (?:noted|argued|praised|highlighted))\b/gi,
  // Block that opens with a short label: "Why it works: ...". Bold labels lose their
  // markup in page text, so the colon is what remains. 22% of frontier-model blocks, 2% of human.
  labelOpener: /^(?:[A-Z][\w'’-]*(?: [\w'’&-]+){0,3}):\s+[A-Z"“]/g,
  // Emoji at the start of a line or list item
  emojiBullet: /^\s*(?:[-*•]\s*)?\p{Extended_Pictographic}/gmu,
};

// Rule of three: "adj, adj, and adj" / "short phrase, short phrase, and short phrase".
const TRIAD = /\b[\w'-]+(?: [\w'-]+){0,2}, [\w'-]+(?: [\w'-]+){0,2},? and [\w'-]+(?: [\w'-]+){0,2}\b/g;

export function structureCounts(text: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, re] of Object.entries(STRUCTURE_PATTERNS)) {
    out[id] = (text.match(re) ?? []).length;
  }
  const triads = (text.match(TRIAD) ?? []).length;
  // One triad is ordinary prose; only repeated use in one block counts.
  out.ruleOfThree = triads >= 2 ? triads - 1 : 0;
  return out;
}

export function structureScore(text: string, cfg: Engine2Config['families']['structure']): number {
  const counts = structureCounts(text);
  let sum = 0;
  for (const [id, n] of Object.entries(counts)) sum += (cfg.patterns[id] ?? 0) * Math.min(n, 3);
  return Math.min(1, sum / cfg.cap);
}

// ---------------------------------------------------------------------------
// Weighted term lists (AI vocabulary, chatbot leftovers)
// ---------------------------------------------------------------------------
const compiled = new WeakMap<readonly WeightedTerm[], { re: RegExp; weight: number }[]>();

function escapeTerm(term: string): string {
  return term
    .toLowerCase()
    .split('*')
    .map(part => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+').replace(/'/g, "['’]"))
    .join("[\\w'-]*");
}

function compileTerms(terms: readonly WeightedTerm[]) {
  let c = compiled.get(terms);
  if (!c) {
    c = terms.map(t => ({
      // \b only where the term starts/ends with a word character
      re: new RegExp(`${/^\w/.test(t.term) ? '\\b' : ''}${escapeTerm(t.term)}${/[\w*]$/.test(t.term) ? '\\b' : ''}`, 'gi'),
      weight: t.weight,
    }));
    compiled.set(terms, c);
  }
  return c;
}

export function termHits(text: string, terms: readonly WeightedTerm[]): { weighted: number; distinct: number } {
  let weighted = 0;
  let distinct = 0;
  for (const { re, weight } of compileTerms(terms)) {
    const n = (text.match(re) ?? []).length;
    if (n > 0) {
      distinct++;
      weighted += weight * Math.min(n, 2);
    }
  }
  return { weighted, distinct };
}

export function vocabScore(text: string, words: number, cfg: Engine2Config['families']['vocab']): number {
  const { weighted, distinct } = termHits(text, cfg.terms);
  // One or two AI-vocabulary words are coincidence; clusters are the signal (WP:AIVOCAB).
  if (distinct < cfg.minDistinct) return 0;
  const per100 = (weighted / Math.max(words, 1)) * 100;
  return Math.min(1, per100 / cfg.densityCap);
}

export function chatbotScore(text: string, cfg: Engine2Config['families']['chatbot']): number {
  return Math.min(1, termHits(text, cfg.phrases).weighted);
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------
export function scoreEngine2(text: string, words: number, rules: Rules & { engine2: Engine2Config }): TextScore {
  const e = rules.engine2;
  const f = e.families;
  const s = rules.signals;

  const phraseHits = s.phraseMatch.phrases.length
    ? phraseMatchScore(text, s.phraseMatch.phrases) * 2 // phraseMatchScore returns hits/2 capped at 1
    : 0;
  const chat = chatbotScore(text, f.chatbot);

  const signals: SignalScore[] = [
    { name: 'vocab', score: vocabScore(text, words, f.vocab), weight: f.vocab.weight },
    { name: 'phrases', score: Math.min(1, phraseHits * f.phrases.perHit), weight: f.phrases.weight },
    { name: 'structure', score: structureScore(text, f.structure), weight: f.structure.weight },
    { name: 'chatbot', score: chat, weight: f.chatbot.weight },
    { name: 'rhythm', score: sentenceUniformityScore(text, f.rhythm.uniformityThreshold, f.rhythm.minSentences), weight: f.rhythm.weight },
    { name: 'punctuation', score: punctuationDensityScore(text, f.punctuation.densityThreshold), weight: f.punctuation.weight },
    { name: 'closers', score: conclusionMarkerScore(text, s.conclusionMarkers.markers), weight: f.closers.weight },
    { name: 'lists', score: listUniformityScore(text, f.lists.varianceThreshold), weight: f.lists.weight },
  ];

  const total = Math.min(1, signals.reduce((sum, x) => sum + x.score * x.weight, 0));
  // Rhythm and punctuation describe style, and careful human writers share them.
  // They can support a flag but never count toward the family minimum.
  const strong = signals.filter(x => !['rhythm', 'punctuation'].includes(x.name) && x.score >= e.familyFloor).length;
  const standalone = chat >= f.chatbot.standaloneAt;

  return {
    score: total,
    signals,
    flagged: total >= rules.threshold && (strong >= e.minFamilies || standalone),
  };
}
