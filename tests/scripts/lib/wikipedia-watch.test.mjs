import { describe, it, expect } from 'vitest';
import { expandAlternatives, termsFromGuideHtml } from '../../../scripts/lib/wikipedia-watch.mjs';

describe('expandAlternatives', () => {
  it('expands slash alternatives', () => {
    expect(expandAlternatives('underscores/highlights its importance/significance')).toEqual([
      'underscores its importance', 'underscores its significance', 'highlights its importance', 'highlights its significance',
    ]);
  });
  it('gives up on runaway products', () => {
    expect(expandAlternatives('a/b/c d/e/f g/h/i')).toEqual([]);
  });
});

describe('termsFromGuideHtml', () => {
  const html = `
    <div class="mw-heading"><h2>Language and tone</h2></div>
    <div class="mbox-text">Words to watch: <i>stands/serves as</i>, <i>is a testament</i>, <i>[...] showcasing</i></div>
    <div style="font-size: 0px; position: absolute; left: -9999px;" aria-hidden="true">
      <div class="mbox-text">Words to watch: <i>penguin comparison</i></div>
    </div>
    <ul>
      <li><b>2023–mid-2024</b> (GPT-4): <i>delve</i>, <i>tapestry</i></li>
      <li><b>Mid-2026 and on</b> (GPT-6): <i>quietly</i>, <i>steady</i><sup class="Inline-Template"><i>unreliable source?</i></sup></li>
    </ul>`;
  const terms = termsFromGuideHtml(html);
  const byTerm = Object.fromEntries(terms.map(t => [t.term, t]));

  it('reads words-to-watch boxes and expands them', () => {
    expect(byTerm['serves as']).toBeTruthy();
    expect(byTerm['stands as']).toBeTruthy();
    expect(byTerm['is a testament']).toBeTruthy();
  });
  it('skips bracketed fragments', () => {
    expect(terms.some(t => t.term.includes('showcasing'))).toBe(false);
  });
  it('ignores the hidden decoy section', () => {
    expect(byTerm['penguin comparison']).toBeUndefined();
  });
  it('tags era terms and marks the unreliable row', () => {
    expect(byTerm.delve).toMatchObject({ era: '2023–mid-2024', unreliable: false });
    expect(byTerm.quietly).toMatchObject({ era: 'Mid-2026 and on', unreliable: true });
    expect(byTerm['unreliable source?']).toBeUndefined();
  });
});
