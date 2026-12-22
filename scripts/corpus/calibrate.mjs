// Builds a rules draft from a base rules file, the Wikipedia guide terms and the
// calibration half of the eval corpus. Prints the evidence for every change.
//
// Usage: node scripts/corpus/calibrate.mjs --base <live rules.json> --phrases <rules.json with the phrase list>
//          --out <rules.json> [--guide terms.json] [--modern config/modern-terms.json] [--split calib|calib-a]
import { readFileSync, writeFileSync } from 'fs';
import { loadCorpus } from './load.mjs';
import { buildIndex, stats, weightFromRatio } from '../lib/term-stats.mjs';
import { fetchGuideTerms } from '../lib/wikipedia-watch.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const base = JSON.parse(readFileSync(arg('base', 'rules/rules.json'), 'utf8'));
const phraseSource = arg('phrases') ? JSON.parse(readFileSync(arg('phrases'), 'utf8')) : base;
const modern = JSON.parse(readFileSync(arg('modern', 'config/modern-terms.json'), 'utf8')).terms;
const guide = arg('guide') ? JSON.parse(readFileSync(arg('guide'), 'utf8')) : await fetchGuideTerms();
const index = buildIndex(loadCorpus({ split: arg('split', 'calib') }));
console.log(`calib: ${index.human.length} human blocks, ${index.ai.length} AI blocks`);
const fmt = s => `${s.phrase.padEnd(34)} ai ${String(s.aiBlocks).padStart(3)} (${s.aiModels}m)  human ${String(s.humanBlocks).padStart(3)}  ratio ${s.ratio.toFixed(1)}`;

// 1. Legacy phrases: drop any phrase the human corpus uses as much as AI does,
//    and any phrase with human hits and no AI hits.
// Phrases that a past validation run admitted from product pages. They are not AI tells.
const MANUAL_DROP = new Set(['part of every workflow', 'in every build', 'every workflow i', 'all my workflows', 'before a single',
  'before it becomes a problem', "before it's too late", 'before this becomes', 'always include']);
const kept = [], dropped = [];
for (const p of phraseSource.signals.phraseMatch.phrases) {
  const s = stats(index, p, 'substring');
  const bad = MANUAL_DROP.has(p.toLowerCase()) || (s.aiBlocks === 0 && s.humanBlocks > 0) || (s.humanBlocks >= 2 && s.ratio < 2);
  (bad ? dropped : kept).push(s);
}
console.log(`\nLegacy phrases: keep ${kept.length}, drop ${dropped.length}`);
for (const s of dropped) console.log('  - ' + fmt(s));

// 2. Vocab terms from the guide. Single words and two-word stock phrases become
//    engine2 vocab. The weight comes from the corpus ratio. A term with no human
//    hits keeps a small prior weight, because the corpus has no GPT, Claude or
//    Gemini output and the guide's eras describe those models. The mid-2026 row
//    is tagged unreliable by the guide itself, so its weights are halved.
const PRIOR = 0.25;
const vocab = [], rejected = [];
for (const t of guide) {
  if (t.term.split(' ').length > 3) continue;
  const s = stats(index, t.term, 'term');
  let w = s.humanBlocks === 0 ? Math.max(PRIOR, weightFromRatio(s.ratio)) : weightFromRatio(s.ratio);
  if (t.unreliable) w = Math.round(w * 50) / 100;
  if (w <= 0) { rejected.push(s); continue; }
  vocab.push({ term: t.term, weight: w, era: t.era ?? 'words-to-watch', s });
}
// 3. Modern terms: kept only with strong calibration evidence across several models.
let modernKept = 0;
for (const term of modern) {
  const s = stats(index, term, 'term');
  if (s.ratio < 5 || s.aiModels < 3 || s.aiBlocks < 5) { console.log('  modern rejected: ' + fmt(s)); continue; }
  const prev = vocab.find(v => v.term === term);
  const weight = weightFromRatio(s.ratio);
  if (prev) prev.weight = Math.max(prev.weight, weight);
  else vocab.push({ term, weight, era: '2026 open models (eval corpus)', s });
  // Modern terms stay out of the legacy phrase list. On the calibration split they added
  // generic bigrams ("the opposite", "can become") that flag human forum and encyclopedia text.
  modernKept++;
}
console.log(`Modern terms kept: ${modernKept}/${modern.length}`);
console.log(`\nGuide terms: ${vocab.length - modernKept} kept, ${rejected.length} rejected (human use ≥ AI use)`);
for (const s of rejected) console.log('  - ' + fmt(s));
console.log('\nStrongest vocab terms:');
for (const v of [...vocab].sort((a, b) => b.s.aiBlocks - a.s.aiBlocks).slice(0, 25)) console.log(`  ${v.weight.toFixed(2)} ${fmt(v.s)}`);

const draft = structuredClone(base);
draft.version = base.version + 1;
// Legacy weights for clients older than engine2 (v0.2.x). Measured on the calibration split:
// rhythm or punctuation alone must never reach the 0.20 default threshold.
draft.signals.phraseMatch.weight = 0.4;
draft.signals.burstiness.weight = 0.15;
draft.signals.punctuationDensity.weight = 0.15;
draft.engine2 = JSON.parse(readFileSync(new URL('./engine2-defaults.json', import.meta.url), 'utf8'));
draft.signals.phraseMatch.phrases = kept.map(s => s.phrase);
draft.engine2.families.vocab.terms = vocab.map(({ term, weight, era }) => ({ term, weight, era }));
writeFileSync(arg('out', 'rules/rules.draft.json'), JSON.stringify(draft, null, 2) + '\n');
console.log(`\nWrote ${arg('out', 'rules/rules.draft.json')} (v${draft.version})`);
