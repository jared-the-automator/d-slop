import type { Rules } from "./types";

// Offline fallback, used until the first remote fetch succeeds.
// Generated from rules/rules.json (v5). Regenerate after every rules change.
export const DEFAULT_RULES: Rules = {
  "version": 5,
  "threshold": 0.2,
  "signals": {
    "phraseMatch": {
      "weight": 0.4,
      "phrases": [
        "delve into",
        "it's worth noting",
        "it is worth noting",
        "tapestry of",
        "as an ai language model",
        "i cannot and will not",
        "it's important to note",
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
        "key takeaway",
        "key takeaways",
        "ever-evolving",
        "in today's fast-paced",
        "the fact of the matter",
        "rest assured",
        "it goes without saying",
        "needless to say",
        "without further ado",
        "as we wrap up",
        "looking ahead",
        "actionable insights",
        "best practices",
        "plays a crucial role",
        "play a crucial role",
        "moving forward",
        "in this article",
        "in this guide"
      ]
    },
    "burstiness": {
      "weight": 0.15,
      "uniformityThreshold": 0.35
    },
    "punctuationDensity": {
      "weight": 0.15,
      "densityThreshold": 0.04
    },
    "listUniformity": {
      "weight": 0.1,
      "varianceThreshold": 0.25
    },
    "conclusionMarkers": {
      "weight": 0.1,
      "markers": [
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
        "wrapping up"
      ]
    }
  },
  "engine2": {
    "minFamilies": 1,
    "familyFloor": 0.5,
    "families": {
      "vocab": {
        "weight": 0.2,
        "minDistinct": 1,
        "densityCap": 2,
        "terms": [
          {
            "term": "stands as",
            "weight": 0.29,
            "era": "words-to-watch"
          },
          {
            "term": "serves as",
            "weight": 0.54,
            "era": "words-to-watch"
          },
          {
            "term": "is a testament",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "is a reminder",
            "weight": 0.79,
            "era": "words-to-watch"
          },
          {
            "term": "a crucial role",
            "weight": 0.54,
            "era": "words-to-watch"
          },
          {
            "term": "a crucial moment",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "a pivotal role",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "a pivotal moment",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "a vital role",
            "weight": 0.54,
            "era": "words-to-watch"
          },
          {
            "term": "a vital moment",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "a significant role",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "a significant moment",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "a key moment",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "underscores its importance",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "underscores its significance",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "highlights its importance",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "highlights its significance",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "reflects broader",
            "weight": 0.54,
            "era": "words-to-watch"
          },
          {
            "term": "symbolizing its ongoing",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "symbolizing its enduring",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "symbolizing its lasting",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "contributing to the",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "marking the",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "shaping the",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "represents a shift",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "marks a shift",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "key turning point",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "evolving landscape",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "focal point",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "indelible mark",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "deeply rooted",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "independent coverage",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "music outlets",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "business outlets",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "tech outlets",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "trade publications",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "cited in",
            "weight": 0.79,
            "era": "words-to-watch"
          },
          {
            "term": "featured in",
            "weight": 0.29,
            "era": "words-to-watch"
          },
          {
            "term": "profiled in",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "is listed in",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "social media presence",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "align with",
            "weight": 0.54,
            "era": "Mid-2024 to mid-2025"
          },
          {
            "term": "resonate with",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "industry reports",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "observers have cited",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "experts argue",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "some critics argue",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "several sources",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "several publications",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "despite these challenges",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "challenges and legacy",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "future outlook",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "boasts",
            "weight": 0.25,
            "era": "2023 to mid-2024"
          },
          {
            "term": "bolstered",
            "weight": 0.25,
            "era": "Mid-2024 to mid-2025"
          },
          {
            "term": "crucial",
            "weight": 0.87,
            "era": "Mid-2024 to mid-2025"
          },
          {
            "term": "deep dive",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "delve",
            "weight": 0.25,
            "era": "2023 to mid-2024"
          },
          {
            "term": "emphasizing",
            "weight": 0.25,
            "era": "Mid-2025 to mid-2026"
          },
          {
            "term": "enduring",
            "weight": 0.44,
            "era": "Mid-2024 to mid-2025"
          },
          {
            "term": "highlight",
            "weight": 0.29,
            "era": "words-to-watch"
          },
          {
            "term": "interplay",
            "weight": 0.25,
            "era": "2023 to mid-2024"
          },
          {
            "term": "intricate",
            "weight": 0.54,
            "era": "2023 to mid-2024"
          },
          {
            "term": "intricacies",
            "weight": 0.25,
            "era": "2023 to mid-2024"
          },
          {
            "term": "landscape",
            "weight": 0.29,
            "era": "2023 to mid-2024"
          },
          {
            "term": "meticulous",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "meticulously",
            "weight": 0.25,
            "era": "2023 to mid-2024"
          },
          {
            "term": "pivotal",
            "weight": 0.25,
            "era": "Mid-2024 to mid-2025"
          },
          {
            "term": "tapestry",
            "weight": 0.25,
            "era": "2023 to mid-2024"
          },
          {
            "term": "underscore",
            "weight": 0.25,
            "era": "Mid-2024 to mid-2025"
          },
          {
            "term": "vibrant",
            "weight": 0.25,
            "era": "Mid-2024 to mid-2025"
          },
          {
            "term": "a wikipedia-style article",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "of course!",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "certainly!",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "you're absolutely right!",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "let me know",
            "weight": 0.79,
            "era": "words-to-watch"
          },
          {
            "term": "more detailed breakdown",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "here is a",
            "weight": 0.54,
            "era": "words-to-watch"
          },
          {
            "term": "not widely available",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "not widely documented",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "not widely disclosed",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "editor note",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "drafting note",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "submission note",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "source audit",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "boasts a",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "profound",
            "weight": 0.29,
            "era": "words-to-watch"
          },
          {
            "term": "showcasing",
            "weight": 0.25,
            "era": "Mid-2025 to mid-2026"
          },
          {
            "term": "natural beauty",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "diverse array",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "in summary",
            "weight": 0.25,
            "era": "words-to-watch"
          },
          {
            "term": "highlighting",
            "weight": 0.29,
            "era": "Mid-2025 to mid-2026"
          },
          {
            "term": "clearer",
            "weight": 0.4,
            "era": "Mid-2026 and on"
          },
          {
            "term": "dependable",
            "weight": 0.13,
            "era": "Mid-2026 and on"
          },
          {
            "term": "echoed",
            "weight": 0.13,
            "era": "Mid-2026 and on"
          },
          {
            "term": "matters",
            "weight": 0.84,
            "era": "Mid-2026 and on"
          },
          {
            "term": "multifaceted",
            "weight": 0.13,
            "era": "Mid-2026 and on"
          },
          {
            "term": "practical",
            "weight": 0.26,
            "era": "Mid-2026 and on"
          },
          {
            "term": "steady",
            "weight": 0.1,
            "era": "Mid-2026 and on"
          },
          {
            "term": "feels",
            "weight": 0.99,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "broader",
            "weight": 0.82,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "quiet",
            "weight": 0.74,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "clarity",
            "weight": 1,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "moments",
            "weight": 1,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "roughly",
            "weight": 0.84,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "honest",
            "weight": 0.69,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "honestly",
            "weight": 0.62,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "curiosity",
            "weight": 0.74,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "merely",
            "weight": 0.65,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "willingness",
            "weight": 0.99,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "uncomfortable",
            "weight": 0.9,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "deeper",
            "weight": 0.83,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "reflects",
            "weight": 0.74,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "truth",
            "weight": 0.59,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "absence",
            "weight": 0.59,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "isn't just",
            "weight": 1,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "not merely",
            "weight": 1,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "honest about",
            "weight": 1,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "a quiet",
            "weight": 1,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "can feel",
            "weight": 1,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "but because",
            "weight": 1,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "not because",
            "weight": 0.69,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "the opposite",
            "weight": 0.94,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "happens when",
            "weight": 0.94,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "a sense of",
            "weight": 0.99,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "can become",
            "weight": 0.94,
            "era": "2026 open models (eval corpus)"
          },
          {
            "term": "went wrong",
            "weight": 0.99,
            "era": "2026 open models (eval corpus)"
          }
        ]
      },
      "phrases": {
        "weight": 0.3,
        "perHit": 0.5
      },
      "structure": {
        "weight": 0.25,
        "cap": 1.2,
        "patterns": {
          "notJustBut": 0.5,
          "notXItsY": 0.6,
          "notXSentenceY": 0.6,
          "noNoJust": 0.8,
          "ratherThanOpener": 0.4,
          "rhetoricalReveal": 0.8,
          "copulaAvoid": 0.4,
          "significanceTail": 0.6,
          "legacyPuffery": 0.6,
          "vagueAttribution": 0.3,
          "emojiBullet": 0.5,
          "ruleOfThree": 0.3
        }
      },
      "chatbot": {
        "weight": 0.3,
        "standaloneAt": 1,
        "phrases": [
          {
            "term": "as an ai language model",
            "weight": 1
          },
          {
            "term": "as a large language model",
            "weight": 1
          },
          {
            "term": "my knowledge cutoff",
            "weight": 1
          },
          {
            "term": "as of my last update",
            "weight": 1
          },
          {
            "term": "i don't have access to real-time",
            "weight": 1
          },
          {
            "term": "you're absolutely right",
            "weight": 0.8
          },
          {
            "term": "would you like me to",
            "weight": 0.8
          },
          {
            "term": "let me know if you'd like",
            "weight": 0.6
          },
          {
            "term": "let me know if you need",
            "weight": 0.5
          },
          {
            "term": "i hope this helps",
            "weight": 0.6
          },
          {
            "term": "hope this helps",
            "weight": 0.4
          },
          {
            "term": "great question",
            "weight": 0.6
          },
          {
            "term": "certainly!",
            "weight": 0.6
          },
          {
            "term": "absolutely!",
            "weight": 0.5
          },
          {
            "term": "here's a breakdown",
            "weight": 0.5
          },
          {
            "term": "here is a breakdown",
            "weight": 0.5
          },
          {
            "term": "feel free to",
            "weight": 0.3
          },
          {
            "term": "happy to help",
            "weight": 0.4
          },
          {
            "term": "[insert",
            "weight": 1
          },
          {
            "term": "[your name]",
            "weight": 1
          }
        ]
      },
      "rhythm": {
        "weight": 0.05,
        "uniformityThreshold": 0.35,
        "minSentences": 3
      },
      "punctuation": {
        "weight": 0.2,
        "densityThreshold": 0.04
      },
      "closers": {
        "weight": 0.05
      },
      "lists": {
        "weight": 0.05,
        "varianceThreshold": 0.25
      }
    }
  }
};
