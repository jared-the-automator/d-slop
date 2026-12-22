import type { Rules } from "./types";

// Offline fallback, used until the first remote fetch succeeds.
// Generated from rules/rules.json (v6). Regenerate after every rules change.
export const DEFAULT_RULES: Rules = {
  version: 6,
  threshold: 0.2,
  signals: {
    phraseMatch: {
      weight: 0.4,
      phrases: [
        "delve into",
        "it's worth noting",
        "it is worth noting",
        "tapestry of",
        "as an ai language model",
        "i cannot and will not",
        "it is important to note",
        "it's important to understand",
        "dive deep",
        "let's explore",
        "let us explore",
        "let's take a look",
        "let us take a look",
        "comprehensive guide",
        "navigating the",
        "in the realm of",
        "at the end of the day",
        "game-changer",
        "pivotal",
        "embark on",
        "underscore the importance",
        "paramount",
        "holistic approach",
        "key takeaways",
        "ever-evolving",
        "in today's fast-paced",
        "rest assured",
        "it goes without saying",
        "without further ado",
        "as we wrap up",
        "looking ahead",
        "actionable insights",
        "best practices",
        "plays a crucial role",
        "play a crucial role",
        "in this guide",
      ],
    },
    burstiness: {
      weight: 0.15,
      uniformityThreshold: 0.35,
    },
    punctuationDensity: {
      weight: 0.15,
      densityThreshold: 0.04,
    },
    listUniformity: {
      weight: 0.1,
      varianceThreshold: 0.25,
    },
    conclusionMarkers: {
      weight: 0.1,
      markers: [
        "in conclusion",
        "to summarize",
        "in summary",
        "to recap",
        "tl;dr",
        "tldr",
        "key takeaway",
        "key takeaways",
        "the bottom line",
        "to wrap up",
        "final thoughts",
        "wrapping up",
      ],
    },
  },
  engine2: {
    minFamilies: 1,
    familyFloor: 0.5,
    families: {
      vocab: {
        weight: 0.2,
        minDistinct: 1,
        densityCap: 2,
        terms: [
          {
            term: "stands as",
            weight: 0.21,
            era: "words-to-watch",
          },
          {
            term: "is a testament",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "is a reminder",
            weight: 0.31,
            era: "words-to-watch",
          },
          {
            term: "a crucial role",
            weight: 0.31,
            era: "words-to-watch",
          },
          {
            term: "a crucial moment",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "a pivotal role",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "a pivotal moment",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "a vital role",
            weight: 0.46,
            era: "words-to-watch",
          },
          {
            term: "a vital moment",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "a significant role",
            weight: 0.46,
            era: "words-to-watch",
          },
          {
            term: "a significant moment",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "a key moment",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "underscores its importance",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "underscores its significance",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "highlights its importance",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "highlights its significance",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "reflects broader",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "symbolizing its ongoing",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "symbolizing its enduring",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "symbolizing its lasting",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "marking the",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "shaping the",
            weight: 0.31,
            era: "words-to-watch",
          },
          {
            term: "represents a shift",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "marks a shift",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "key turning point",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "evolving landscape",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "focal point",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "indelible mark",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "deeply rooted",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "independent coverage",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "music outlets",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "business outlets",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "tech outlets",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "trade publications",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "cited in",
            weight: 0.46,
            era: "words-to-watch",
          },
          {
            term: "profiled in",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "is listed in",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "social media presence",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "align with",
            weight: 1,
            era: "Mid-2024 to mid-2025",
          },
          {
            term: "resonate with",
            weight: 0.31,
            era: "words-to-watch",
          },
          {
            term: "associated with",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "industry reports",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "observers have cited",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "experts argue",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "some critics argue",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "several sources",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "several publications",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "despite these challenges",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "challenges and legacy",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "future outlook",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "crucial",
            weight: 0.94,
            era: "Mid-2024 to mid-2025",
          },
          {
            term: "deep dive",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "delve",
            weight: 0.25,
            era: "2023 to mid-2024",
          },
          {
            term: "emphasizing",
            weight: 0.76,
            era: "Mid-2025 to mid-2026",
          },
          {
            term: "enduring",
            weight: 0.35,
            era: "Mid-2024 to mid-2025",
          },
          {
            term: "enhance",
            weight: 0.58,
            era: "Mid-2025 to mid-2026",
          },
          {
            term: "fostering",
            weight: 0.21,
            era: "Mid-2024 to mid-2025",
          },
          {
            term: "highlight",
            weight: 0.21,
            era: "words-to-watch",
          },
          {
            term: "interplay",
            weight: 0.81,
            era: "2023 to mid-2024",
          },
          {
            term: "intricate",
            weight: 0.64,
            era: "2023 to mid-2024",
          },
          {
            term: "intricacies",
            weight: 0.25,
            era: "2023 to mid-2024",
          },
          {
            term: "landscape",
            weight: 0.53,
            era: "2023 to mid-2024",
          },
          {
            term: "meticulously",
            weight: 0.25,
            era: "2023 to mid-2024",
          },
          {
            term: "pivotal",
            weight: 0.39,
            era: "Mid-2024 to mid-2025",
          },
          {
            term: "robust",
            weight: 0.73,
            era: "words-to-watch",
          },
          {
            term: "tapestry",
            weight: 0.64,
            era: "2023 to mid-2024",
          },
          {
            term: "testament",
            weight: 0.17,
            era: "2023 to mid-2024",
          },
          {
            term: "underscore",
            weight: 0.31,
            era: "Mid-2024 to mid-2025",
          },
          {
            term: "valuable",
            weight: 0.17,
            era: "2023 to mid-2024",
          },
          {
            term: "vibrant",
            weight: 0.28,
            era: "Mid-2024 to mid-2025",
          },
          {
            term: "a wikipedia-style article",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "of course!",
            weight: 0.31,
            era: "words-to-watch",
          },
          {
            term: "certainly!",
            weight: 0.76,
            era: "words-to-watch",
          },
          {
            term: "you're absolutely right!",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "let me know",
            weight: 0.24,
            era: "words-to-watch",
          },
          {
            term: "more detailed breakdown",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "not widely available",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "not widely documented",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "not widely disclosed",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "editor note",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "drafting note",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "submission note",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "source audit",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "boasts a",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "rich",
            weight: 0.26,
            era: "words-to-watch",
          },
          {
            term: "profound",
            weight: 0.43,
            era: "words-to-watch",
          },
          {
            term: "enhancing",
            weight: 0.31,
            era: "words-to-watch",
          },
          {
            term: "showcasing",
            weight: 0.39,
            era: "Mid-2025 to mid-2026",
          },
          {
            term: "natural beauty",
            weight: 0.31,
            era: "words-to-watch",
          },
          {
            term: "groundbreaking",
            weight: 0.17,
            era: "words-to-watch",
          },
          {
            term: "diverse array",
            weight: 0.25,
            era: "words-to-watch",
          },
          {
            term: "in summary",
            weight: 1,
            era: "words-to-watch",
          },
          {
            term: "overall",
            weight: 0.19,
            era: "words-to-watch",
          },
          {
            term: "key",
            weight: 0.32,
            era: "2023 to mid-2024",
          },
          {
            term: "highlighting",
            weight: 0.51,
            era: "Mid-2025 to mid-2026",
          },
          {
            term: "dependable",
            weight: 0.13,
            era: "Mid-2026 and on",
          },
          {
            term: "echoed",
            weight: 0.13,
            era: "Mid-2026 and on",
          },
          {
            term: "matters",
            weight: 0.22,
            era: "Mid-2026 and on",
          },
          {
            term: "multifaceted",
            weight: 0.32,
            era: "Mid-2026 and on",
          },
          {
            term: "practical",
            weight: 0.26,
            era: "Mid-2026 and on",
          },
          {
            term: "prioritize",
            weight: 0.17,
            era: "Mid-2026 and on",
          },
          {
            term: "universally",
            weight: 0.3,
            era: "Mid-2026 and on",
          },
          {
            term: "clarity",
            weight: 0.7,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "moments",
            weight: 0.64,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "willingness",
            weight: 0.85,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "truth",
            weight: 0.7,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "isn't just",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "not merely",
            weight: 0.91,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "honest about",
            weight: 0.76,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "a quiet",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "can feel",
            weight: 0.85,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "but because",
            weight: 0.85,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "isn't about",
            weight: 0.76,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "can lead to",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "crucial for",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "is crucial",
            weight: 0.91,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "a breakdown of",
            weight: 0.99,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "here's a breakdown",
            weight: 0.93,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "let's break down",
            weight: 0.85,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "i can help",
            weight: 0.99,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "while maintaining",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "real-world",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "actionable",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "high-quality",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "considerations",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "a fundamental",
            weight: 0.96,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "no single",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "there isn't a",
            weight: 0.81,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "depends heavily on",
            weight: 0.71,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "this creates a",
            weight: 0.93,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "think of it like",
            weight: 0.81,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "rather than just",
            weight: 0.83,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "is not just",
            weight: 0.93,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "refine",
            weight: 0.99,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "precise",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "nuanced",
            weight: 0.81,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "you might be",
            weight: 0.93,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "based on your",
            weight: 0.85,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "if you'd like",
            weight: 0.71,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "and potentially",
            weight: 0.97,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "systemic",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
          {
            term: "sustained",
            weight: 1,
            era: "2026 open models (eval corpus)",
          },
        ],
      },
      phrases: {
        weight: 0.3,
        perHit: 0.5,
      },
      structure: {
        weight: 0.25,
        cap: 1.2,
        patterns: {
          notJustBut: 0.5,
          notXItsY: 0.6,
          notXSentenceY: 0.6,
          noNoJust: 0.8,
          ratherThanOpener: 0.4,
          rhetoricalReveal: 0.8,
          copulaAvoid: 0.4,
          significanceTail: 0.6,
          legacyPuffery: 0.6,
          vagueAttribution: 0.3,
          emojiBullet: 0.5,
          ruleOfThree: 0.3,
          labelOpener: 0.4,
        },
      },
      chatbot: {
        weight: 0.3,
        standaloneAt: 1,
        phrases: [
          {
            term: "as an ai language model",
            weight: 1,
          },
          {
            term: "as a large language model",
            weight: 1,
          },
          {
            term: "my knowledge cutoff",
            weight: 1,
          },
          {
            term: "as of my last update",
            weight: 1,
          },
          {
            term: "i don't have access to real-time",
            weight: 1,
          },
          {
            term: "you're absolutely right",
            weight: 0.8,
          },
          {
            term: "would you like me to",
            weight: 0.8,
          },
          {
            term: "let me know if you'd like",
            weight: 0.6,
          },
          {
            term: "let me know if you need",
            weight: 0.5,
          },
          {
            term: "i hope this helps",
            weight: 0.6,
          },
          {
            term: "hope this helps",
            weight: 0.4,
          },
          {
            term: "great question",
            weight: 0.6,
          },
          {
            term: "certainly!",
            weight: 0.6,
          },
          {
            term: "absolutely!",
            weight: 0.5,
          },
          {
            term: "here's a breakdown",
            weight: 0.5,
          },
          {
            term: "here is a breakdown",
            weight: 0.5,
          },
          {
            term: "feel free to",
            weight: 0.3,
          },
          {
            term: "happy to help",
            weight: 0.4,
          },
          {
            term: "[insert",
            weight: 1,
          },
          {
            term: "[your name]",
            weight: 1,
          },
        ],
      },
      rhythm: {
        weight: 0.05,
        uniformityThreshold: 0.35,
        minSentences: 3,
      },
      punctuation: {
        weight: 0.2,
        densityThreshold: 0.04,
      },
      closers: {
        weight: 0.05,
      },
      lists: {
        weight: 0.05,
        varianceThreshold: 0.25,
      },
    },
  },
};
