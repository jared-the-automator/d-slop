// Splits text the way the extension sees it: leaf p / li / blockquote blocks of 25+ words.
import { parse } from 'node-html-parser';

export const MIN_WORDS = 25;
const wc = t => t.trim().split(/\s+/).filter(Boolean).length;

// Elements a reader never sees. Wikipedia:Signs of AI writing hides a decoy
// section this way (font-size 0, off-screen, aria-hidden) to poison scrapers.
const HIDDEN_STYLE = /display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?:px|em|rem|%)?\s*(?:;|$)|left\s*:\s*-\d{3,}px|clip\s*:\s*rect\(0/i;

export function removeHidden(root) {
  for (const el of root.querySelectorAll('*')) {
    if (!el.parentNode) continue;
    if (el.getAttribute('aria-hidden') === 'true' || el.hasAttribute('hidden') || HIDDEN_STYLE.test(el.getAttribute('style') ?? '')) {
      el.remove();
    }
  }
  return root;
}

export function blocksFromHtml(html) {
  const root = removeHidden(parse(html, { blockTextElements: { script: false, style: false, noscript: false } }));
  for (const el of root.querySelectorAll('nav, header, footer, aside, [role="navigation"], [role="banner"], [role="complementary"], [role="search"], table, .reference, .mw-editsection, sup')) el.remove();
  const out = [];
  for (const el of root.querySelectorAll('p, li, blockquote')) {
    if (el.querySelector('p, li, blockquote')) continue;
    const t = el.text.replace(/\s+/g, ' ').trim();
    if (wc(t) >= MIN_WORDS) out.push(t);
  }
  return out;
}

// Markdown output from a chat model, as a web page would render it.
export function blocksFromMarkdown(md) {
  const out = [];
  const clean = s => s
    .replace(/\*\*([^*]+)\*\*/g, '$1').replace(/__([^_]+)__/g, '$1')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ').trim();
  for (const chunk of md.replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/)) {
    const lines = chunk.split('\n').filter(l => l.trim());
    if (!lines.length || /^\s*(#|\||-{3,}|={3,})/.test(lines[0]) && lines.length === 1) continue;
    const isList = lines.every(l => /^\s*([-*•+]|\d+[.)])\s/.test(l) || /^\s{2,}\S/.test(l));
    const parts = isList ? lines.map(l => l.replace(/^\s*([-*•+]|\d+[.)])\s+/, '')) : [lines.filter(l => !/^\s*(#|\|)/.test(l)).join(' ')];
    for (const p of parts) {
      const t = clean(p);
      if (wc(t) >= MIN_WORDS) out.push(t);
    }
  }
  return out;
}
