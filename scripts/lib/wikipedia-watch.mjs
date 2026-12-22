// Reads the "Words to watch" boxes and the AI-vocabulary era list from
// Wikipedia:Signs of AI writing. The guide is a living page, so discovery
// re-reads it every run instead of treating it as a seen URL.
import { parse } from 'node-html-parser';
import { removeHidden } from '../corpus/blocks.mjs';

export const GUIDE_API =
  'https://en.wikipedia.org/w/api.php?action=parse&format=json&formatversion=2&page=Wikipedia:Signs_of_AI_writing&prop=text';
export const GUIDE_URL = 'https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing';

// "underscores/highlights its importance/significance" -> 4 phrases
export function expandAlternatives(item) {
  const tokens = item.trim().split(/\s+/).map(t => t.split('/').filter(Boolean));
  let out = [''];
  for (const options of tokens) {
    out = out.flatMap(prefix => options.map(o => (prefix ? `${prefix} ${o}` : o)));
    if (out.length > 16) return [];
  }
  return out;
}

const clean = s => s.toLowerCase().replace(/[“”"'’‘]/g, "'").replace(/^'+|'+$/g, '').replace(/\s+/g, ' ').trim();

export function termsFromGuideHtml(html) {
  const root = removeHidden(parse(html));
  for (const li of root.querySelectorAll('li')) {
    if (/unreliable source/i.test(li.toString())) li.setAttribute('data-unreliable', '1');
  }
  // Inline maintenance tags ({{Unreliable source?}}) render as <sup> with italics.
  for (const el of root.querySelectorAll('sup, .noprint, .Inline-Template')) el.remove();
  const terms = new Map(); // term -> { era, section }

  // Section names come from the nearest preceding heading.
  let section = '';
  const walk = node => {
    for (const el of node.childNodes ?? []) {
      if (!el.tagName) continue;
      if (/^H[2-4]$/.test(el.tagName) || el.classList?.contains('mw-heading')) section = el.text.trim();
      const box = el.classList?.contains('mbox-text') && /^Words to watch/i.test(el.text.trim());
      if (box) {
        for (const i of el.querySelectorAll('i')) {
          const raw = i.text;
          if (/[[\]…]|\.\.\./.test(raw)) continue;
          for (const t of expandAlternatives(raw)) {
            const term = clean(t);
            if (term.length >= 3 && term.split(' ').length <= 6 && !terms.has(term)) terms.set(term, { era: null, section });
          }
        }
        continue;
      }
      walk(el);
    }
  };
  walk(root);

  // Era list: "<b>Mid-2026 and on</b> (GPT-6): <i>challenge</i>, <i>clearer</i> ..."
  for (const li of root.querySelectorAll('li')) {
    const b = li.querySelector('b');
    if (!b || !/^(early|mid|late)?-?\s?\d{4}|^\d{4}/i.test(b.text.trim())) continue;
    const unreliable = li.getAttribute('data-unreliable') === '1';
    for (const i of li.querySelectorAll('i')) {
      for (const t of expandAlternatives(i.text)) {
        const term = clean(t);
        if (term.length >= 3) terms.set(term, { era: b.text.trim(), unreliable, section: terms.get(term)?.section ?? 'AI vocabulary' });
      }
    }
  }
  return [...terms].map(([term, meta]) => ({ term, ...meta }));
}

export async function fetchGuideTerms() {
  const r = await fetch(GUIDE_API, {
    headers: { 'User-Agent': 'd-slop-discovery/1.0 (+https://github.com/jared-the-automator/d-slop)' },
    signal: AbortSignal.timeout(60000),
  });
  if (!r.ok) throw new Error(`guide fetch HTTP ${r.status}`);
  const j = await r.json();
  return termsFromGuideHtml(j.parse.text);
}
