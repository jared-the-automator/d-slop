export type DisplayMode = 'highlight' | 'collapse' | 'hidden';

export interface SignalConfig {
  weight: number;
}

export interface PhraseMatchConfig extends SignalConfig {
  readonly phrases: readonly string[];
}

export interface BurstinessConfig extends SignalConfig {
  uniformityThreshold: number;
}

export interface PunctuationConfig extends SignalConfig {
  densityThreshold: number;
}

export interface ListUniformityConfig extends SignalConfig {
  varianceThreshold: number;
}

export interface ConclusionConfig extends SignalConfig {
  readonly markers: readonly string[];
}

/** A weighted term. `*` matches the rest of a word; a space matches any whitespace. */
export interface WeightedTerm {
  term: string;
  weight: number;
  era?: string;
}

/**
 * Second-generation scoring, read by v0.3.0+ clients. Older clients ignore this
 * block and keep scoring with `signals`, so it can ship without breaking them.
 */
export interface Engine2Config {
  /** Number of families that must reach `familyFloor` before a block can flag. */
  minFamilies: number;
  familyFloor: number;
  families: {
    vocab: { weight: number; terms: WeightedTerm[]; minDistinct: number; densityCap: number };
    /** Scores `signals.phraseMatch.phrases`, so the pipeline maintains one list. */
    phrases: { weight: number; perHit: number };
    structure: { weight: number; patterns: Record<string, number>; cap: number };
    chatbot: { weight: number; phrases: WeightedTerm[]; standaloneAt: number };
    rhythm: { weight: number; uniformityThreshold: number; minSentences: number };
    punctuation: { weight: number; densityThreshold: number };
    /** Scores `signals.conclusionMarkers.markers`. */
    closers: { weight: number };
    lists: { weight: number; varianceThreshold: number };
  };
}

export interface Rules {
  version: number;
  threshold: number;
  engine2?: Engine2Config;
  signals: {
    phraseMatch: PhraseMatchConfig;
    burstiness: BurstinessConfig;
    punctuationDensity: PunctuationConfig;
    listUniformity: ListUniformityConfig;
    conclusionMarkers: ConclusionConfig;
  };
}

export interface SignalScore {
  name: string;
  score: number;
  weight: number;
}

export interface TextScore {
  score: number;
  signals: SignalScore[];
  flagged: boolean;
}

export interface ExtensionState {
  enabled: boolean;
  mode: DisplayMode;
}
