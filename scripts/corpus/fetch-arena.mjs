// Labelled frontier-model answers from LMArena (arena-expert-5k and one shard of
// arena-human-preference-140k, both 2025).
// Each answer carries the model that wrote it, so this covers GPT, Claude and
// Gemini, which the free generation routes cannot reach. The model outputs fall
// under each provider's terms, so the file stays in git-ignored .corpus/ai.
//
// Usage: node scripts/corpus/fetch-arena.mjs [--per-model 40]
import { createWriteStream, existsSync, mkdirSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';
import { asyncBufferFromFile, parquetReadObjects } from 'hyparquet';
import { compressors } from 'hyparquet-compressors';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const HF = name => `https://huggingface.co/datasets/lmarena-ai/${name}/resolve/refs%2Fconvert%2Fparquet/default/train/0000.parquet`;
const parseTags = t => (typeof t === 'string' ? JSON.parse(t.replace(/'/g, '"').replace(/None/g, 'null').replace(/True/g, 'true').replace(/False/g, 'false')) : t ?? {});
const SETS = [
  { name: 'arena-expert-5k', extra: ['occupational_tags'], keep: r => proseTopic(r.occupational_tags) },
  { name: 'arena-human-preference-140k', extra: ['category_tag', 'is_code'], keep: r => {
    const t = parseTags(r.category_tag);
    return !r.is_code && !t['math_v0.1']?.math;
  } },
];
const OUT = resolve(ROOT, '.corpus/ai/lmarena.jsonl');
const UA = 'd-slop-eval (github.com/jared-the-automator/d-slop)';
const args = process.argv.slice(2);
const PER_MODEL = Number(args[args.indexOf('--per-model') + 1] || 40);

/** Provider family from an LMArena model id; null for models we already cover or do not track. */
export function familyOf(model) {
  if (/^claude/.test(model)) return 'claude';
  if (/^(gpt|chatgpt|o\d)/.test(model)) return 'gpt';
  if (/^gemini/.test(model)) return 'gemini';
  return null;
}

// Expert prompts skew to maths and science. Keep the topics whose answers are prose.
const PROSE_TAGS = ['writing_and_literature_and_language', 'business_and_management_and_financial_operations', 'sales_and_retail',
  'entertainment_and_sports_and_media', 'community_and_social_service', 'legal_and_government', 'philosophy_and_religion_and_theology',
  'medicine_and_healthcare', 'education', 'travel', 'food_preparation_and_serving', 'personal_care_and_service', 'real_estate', 'visual_arts_and_design'];
export function proseTopic(tags) {
  const t = parseTags(tags);
  return !t.mathematical && PROSE_TAGS.some(k => t[k]);
}

/** Read one Python string literal starting at quote index i. Returns [value, endIndex]. */
function pyString(src, i) {
  const q = src[i];
  let out = '';
  for (let j = i + 1; j < src.length; j++) {
    const c = src[j];
    if (c === q) return [out, j + 1];
    if (c !== '\\') { out += c; continue; }
    const n = src[++j];
    if (n === 'n') out += '\n';
    else if (n === 't') out += '\t';
    else if (n === 'r') out += '\r';
    else if (n === 'x') { out += String.fromCharCode(parseInt(src.slice(j + 1, j + 3), 16)); j += 2; }
    else if (n === 'u') { out += String.fromCharCode(parseInt(src.slice(j + 1, j + 5), 16)); j += 4; }
    else if (n === 'U') { out += String.fromCodePoint(parseInt(src.slice(j + 1, j + 9), 16)); j += 8; }
    else out += n;
  }
  return [out, src.length];
}

/**
 * Plain text of the assistant turns in one LMArena conversation. The parquet
 * column holds a Python repr of a numpy array, so this walks it token by token:
 * each 'role' sets the speaker, each 'text' literal belongs to the last speaker.
 */
export function assistantText(conv) {
  if (Array.isArray(conv)) conv = JSON.stringify(conv);
  if (typeof conv !== 'string') return '';
  const re = /['"](role|text)['"]:\s*(['"])/g;
  const parts = [];
  let role = null, m;
  while ((m = re.exec(conv))) {
    const [value, end] = pyString(conv, m.index + m[0].length - 1);
    re.lastIndex = end;
    if (m[1] === 'role') role = value;
    else if (role === 'assistant' && value.trim()) parts.push(value);
  }
  return parts.join('\n\n');
}

async function download(url, path) {
  if (existsSync(path)) return;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(path));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(resolve(ROOT, '.corpus/ai'), { recursive: true });
  const docs = [];
  for (const set of SETS) {
    const cache = resolve(ROOT, `.corpus/${set.name}.parquet`);
    await download(HF(set.name), cache);
    const rows = await parquetReadObjects({
      file: await asyncBufferFromFile(cache), compressors,
      columns: ['id', 'model_a', 'model_b', 'conversation_a', 'conversation_b', 'language', ...set.extra],
    });
    const byModel = new Map();
    for (const r of rows) {
      if (r.language !== 'en' || !set.keep(r)) continue;
      for (const [model, conv] of [[r.model_a, r.conversation_a], [r.model_b, r.conversation_b]]) {
        const family = familyOf(model);
        if (!family) continue;
        const text = assistantText(conv);
        // Skip code and maths answers: the extension scores prose.
        if (!text || (text.match(/```/g) ?? []).length >= 2 || /\\(frac|sum|int|mathbb|cdot|left|right)\b|\$\$/.test(text)) continue;
        const list = byModel.get(model) ?? [];
        list.push({ id: `lmarena:${r.id}:${model}`, model, family, genre: 'chat', variant: 'plain', source: `lmarena-ai/${set.name}`, text });
        byModel.set(model, list);
      }
    }
    const picked = [...byModel.values()].flatMap(l => l.slice(0, PER_MODEL));
    console.log(`  ${set.name}: ${picked.length} answers from ${byModel.size} models`);
    docs.push(...picked);
  }
  writeFileSync(OUT, docs.map(d => JSON.stringify(d)).join('\n') + '\n');
  const fam = {};
  for (const d of docs) fam[d.family] = (fam[d.family] ?? 0) + 1;
  console.log(`Wrote ${docs.length} answers to ${OUT}`, fam);
}
