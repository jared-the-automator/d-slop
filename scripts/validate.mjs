// Validate discovered phrase candidates and update rules/rules.json.
//
// Every unprocessed file in candidates/ goes through three gates:
//   1. prefilter  — sanitize, dedupe, drop junk and phrases already in the rules
//   2. corpus     — the phrase must be measurably more common in current-model output
//                   than in pre-2022 human writing (calibration half of the eval corpus)
//   3. Haiku      — a cheap model rejects phrases that are generic or topical, in chunks of 100
// Live phrases that the human corpus uses as often as AI does are removed as stale.
//
// Flags: --dry-run (no model calls, no writes), --rules <path>
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import Anthropic from '@anthropic-ai/sdk';
import { loadCorpus } from './corpus/load.mjs';
import { buildIndex } from './lib/term-stats.mjs';
import { prefilter, corpusGate, stalePhrases, parseJsonArray } from './lib/candidate-gate.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const DRY = args.includes('--dry-run');
const RULES = resolve(ROOT, flag('--rules', 'rules/rules.json'));
const LEDGER = resolve(ROOT, 'config/validated-candidates.json');
const MODEL = process.env.VALIDATE_MODEL || 'claude-haiku-5-5';
const CHUNK = 100;

const readJson = p => JSON.parse(readFileSync(p, 'utf8'));
const writeJson = (p, d) => writeFileSync(p, JSON.stringify(d, null, 2) + '\n');

if (!DRY && !process.env.ANTHROPIC_API_KEY) {
  console.error('Error: ANTHROPIC_API_KEY is not set (use --dry-run to skip model calls)');
  process.exit(1);
}

const ledger = existsSync(LEDGER) ? readJson(LEDGER) : { files: [] };
const pending = readdirSync(resolve(ROOT, 'candidates'))
  .filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f) && !ledger.files.includes(f))
  .sort();
if (!pending.length) {
  console.log('No unprocessed candidates files.');
  process.exit(0);
}

const rules = readJson(RULES);
const livePhrases = rules.signals.phraseMatch.phrases;
const liveVocab = rules.engine2?.families.vocab.terms ?? [];
const lists = pending.map(f => readJson(resolve(ROOT, 'candidates', f)).candidates ?? []);
console.log(`Files: ${pending.join(', ')} (${lists.flat().length} raw candidates)`);

const { kept, rejected: junk } = prefilter(lists, [...livePhrases, ...liveVocab.map(t => t.term)]);
console.log(`Prefilter: ${kept.length} kept, ${junk.length} dropped`);

const index = buildIndex(loadCorpus({ split: 'calib' }));
console.log(`Corpus (calib): ${index.human.length} human blocks, ${index.ai.length} AI blocks`);
const gate = corpusGate(index, kept);
console.log(`Corpus gate: ${gate.phrases.length} phrases, ${gate.vocab.length} vocab terms, ${gate.rejected.length} rejected`);
for (const s of [...gate.phrases, ...gate.vocab]) {
  console.log(`  ${s.phrase.padEnd(40)} ai ${s.aiBlocks}/${s.aiDocs}d/${s.aiModels}m  human ${s.humanBlocks}  ratio ${s.ratio.toFixed(1)}`);
}

const stale = stalePhrases(index, livePhrases);
console.log(`Stale live phrases: ${stale.length}`);
for (const s of stale) console.log(`  - ${s.phrase} (human ${s.humanBlocks}, ai ${s.aiBlocks}, ratio ${s.ratio.toFixed(2)})`);

const client = DRY ? null : new Anthropic();

async function review(items) {
  if (DRY || !items.length) return items;
  const accepted = [];
  for (let i = 0; i < items.length; i += CHUNK) {
    const chunk = items.slice(i, i + CHUNK);
    const list = chunk.map((s, j) => `${j}: ${s.phrase}`).join('\n');
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      output_config: { effort: 'low' },
      messages: [{
        role: 'user',
        content:
          'Each phrase below is more common in recent AI-generated text than in human text from before 2022. ' +
          'Decide whether it is a useful AI-writing tell for a browser extension that scans any web page.\n\n' +
          'Keep a phrase only if it is a stylistic habit of language models: stock wording, filler, framing or a chatbot formula. ' +
          'Reject a phrase if it is about a topic (a product, field, place or brand), a fragment of a longer idea, or ordinary wording that people use often.\n\n' +
          `Phrases:\n${list}\n\n` +
          `Return only a JSON array of ${chunk.length} booleans in the same order, true = keep.`,
      }],
    });
    const text = msg.content.find(b => b.type === 'text')?.text ?? '';
    const verdicts = parseJsonArray(text);
    if (!verdicts || verdicts.length !== chunk.length) {
      console.warn(`  chunk ${i / CHUNK}: unparseable reply (${msg.stop_reason}); rejecting all ${chunk.length}`);
      continue;
    }
    chunk.forEach((s, j) => verdicts[j] === true && accepted.push(s));
  }
  return accepted;
}

// A failed review call (no API credit, outage) adds no candidates and leaves the
// discovery files unprocessed, so the next run reviews them. The gate and the
// push of the repo rules still run.
let phrasesOk = [], vocabOk = [], reviewFailed = false;
try {
  phrasesOk = await review(gate.phrases);
  vocabOk = await review(gate.vocab);
} catch (err) {
  reviewFailed = true;
  phrasesOk = []; vocabOk = [];
  console.warn(`Model review failed, no candidates added: ${String(err.message).slice(0, 200)}`);
}
console.log(`Model review: ${phrasesOk.length}/${gate.phrases.length} phrases, ${vocabOk.length}/${gate.vocab.length} vocab kept`);

if (DRY) {
  console.log('Dry run: no files written.');
  process.exit(0);
}

const staleSet = new Set(stale.map(s => s.phrase));
const changed = phrasesOk.length + vocabOk.length + staleSet.size > 0;
if (changed) {
  const prev = rules.version;
  rules.signals.phraseMatch.phrases = [...livePhrases.filter(p => !staleSet.has(p)), ...phrasesOk.map(s => s.phrase)];
  if (rules.engine2 && vocabOk.length) {
    rules.engine2.families.vocab.terms = [...liveVocab, ...vocabOk.map(s => ({ term: s.phrase, weight: s.weight, era: 'discovered' }))];
  }
  rules.version = prev + 1;
  writeJson(RULES, rules);
  console.log(`Rules v${prev} → v${rules.version}: +${phrasesOk.length} phrases, +${rules.engine2 ? vocabOk.length : 0} vocab, -${staleSet.size} stale`);
} else {
  console.log('No rules changes.');
}
if (!reviewFailed) ledger.files = [...ledger.files, ...pending].sort();
writeJson(LEDGER, ledger);
