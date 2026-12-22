import { describe, it, expect } from 'vitest';
import { blocksFromHtml, blocksFromMarkdown } from '../../../scripts/corpus/blocks.mjs';

const long = 'This sentence has enough plain words in it to pass the minimum block length that the scorer uses for every single block on a web page.';

describe('blocksFromHtml', () => {
  it('drops hidden text and page chrome', () => {
    const html = `<nav><p>${long}</p></nav><p>${long}</p>
      <div aria-hidden="true"><p>hidden ${long}</p></div>
      <div style="font-size:0px"><p>zero ${long}</p></div>
      <p style="display: none">none ${long}</p>`;
    expect(blocksFromHtml(html)).toEqual([long]);
  });
});

describe('blocksFromMarkdown', () => {
  it('splits list items into blocks and strips markup', () => {
    const md = `## Heading\n\n**Bold** ${long}\n\n- item one ${long}\n- item two ${long}`;
    const blocks = blocksFromMarkdown(md);
    expect(blocks).toHaveLength(3);
    expect(blocks[0].startsWith('Bold ')).toBe(true);
  });
});
