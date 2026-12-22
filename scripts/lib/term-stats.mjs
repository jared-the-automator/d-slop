// Corpus statistics for a phrase or term: how often it appears in AI blocks
// versus pre-2022 human blocks. This is the evidence gate for every rules change.
const esc = s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

// Same matching semantics as engine2's term matcher: `*` = rest of word.
export function termRegex(term) {
  const body = term.toLowerCase().split('*').map(p => esc(p).replace(/ /g, '\\s+').replace(/'/g, "['’]")).join("[\\w'-]*");
  return new RegExp(`${/^\w/.test(term) ? '\\b' : ''}${body}${/[\w*]$/.test(term) ? '\\b' : ''}`, 'i');
}

export function buildIndex({ human, ai }) {
  const h = [], a = [];
  for (const d of human) for (const b of d.blocks) h.push({ text: b.toLowerCase(), doc: d.id });
  for (const d of ai) for (const b of d.blocks) a.push({ text: b.toLowerCase(), doc: d.id, model: d.model, genre: d.genre });
  return { human: h, ai: a };
}

/** mode 'substring' matches like the legacy phraseMatch signal; 'term' like engine2 vocab. */
export function stats(index, phrase, mode = 'substring') {
  const p = phrase.toLowerCase();
  const re = mode === 'term' ? termRegex(phrase) : null;
  const hit = t => (re ? re.test(t) : t.includes(p));
  let hb = 0, ab = 0;
  const aiDocs = new Set(), aiModels = new Set(), aiGenres = new Set(), humanDocs = new Set();
  for (const b of index.human) if (hit(b.text)) { hb++; humanDocs.add(b.doc); }
  for (const b of index.ai) if (hit(b.text)) { ab++; aiDocs.add(b.doc); aiModels.add(b.model); aiGenres.add(b.genre); }
  const humanRate = hb / Math.max(index.human.length, 1);
  const aiRate = ab / Math.max(index.ai.length, 1);
  const floor = 0.5 / Math.max(index.human.length, 1);
  return {
    phrase, humanBlocks: hb, aiBlocks: ab, humanDocs: humanDocs.size, aiDocs: aiDocs.size, aiModels: aiModels.size, aiGenres: aiGenres.size,
    humanRate, aiRate, ratio: aiRate / Math.max(humanRate, floor),
  };
}

/** Weight for an engine2 vocab term from its AI/human ratio. */
export function weightFromRatio(ratio) {
  if (!(ratio > 1.5)) return 0;
  return Math.round(Math.min(1, Math.log2(ratio) / 4) * 100) / 100;
}
