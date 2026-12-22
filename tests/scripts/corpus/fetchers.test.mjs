import { describe, it, expect } from 'vitest';
import { genreOf } from '../../../scripts/corpus/fetch-c4.mjs';
import { familyOf, proseTopic, assistantText } from '../../../scripts/corpus/fetch-arena.mjs';
import { cleanBody } from '../../../scripts/corpus/fetch-github-ai.mjs';

describe('genreOf (C4)', () => {
  it('maps essay hosts and company blogs', () => {
    expect(genreOf('https://medium.com/@someone/a-post')).toBe('essay');
    expect(genreOf('https://www.theatlantic.com/ideas/archive/2019/01/x/')).toBe('essay');
    expect(genreOf('https://acme-widgets.com/blog/why-widgets')).toBe('marketing');
  });
  it('rejects news blogs, non-blog pages and bad URLs', () => {
    expect(genreOf('https://www.nytimes.com/blog/x')).toBeNull();
    expect(genreOf('https://acme-widgets.com/about')).toBeNull();
    expect(genreOf('not a url')).toBeNull();
  });
});

describe('LMArena parsing', () => {
  it('maps model ids to provider families', () => {
    expect(familyOf('claude-opus-4-1-20250805')).toBe('claude');
    expect(familyOf('gpt-5-high')).toBe('gpt');
    expect(familyOf('o3-2025-04-16')).toBe('gpt');
    expect(familyOf('gemini-2.5-pro')).toBe('gemini');
    expect(familyOf('qwen3-235b')).toBeNull();
  });

  it('keeps prose topics and drops maths', () => {
    expect(proseTopic({ writing_and_literature_and_language: true, mathematical: false })).toBe(true);
    expect(proseTopic({ writing_and_literature_and_language: true, mathematical: true })).toBe(false);
  });

  it('reads assistant text from the Python repr, with escapes', () => {
    const conv = `[{'role': 'user', 'content': array([{'type': 'text', 'text': 'Hi?'}])}
 {'role': 'assistant', 'content': array([{'type': 'text', 'text': "It's fine.\\nNext line \\u2014 dash"}])}]`;
    expect(assistantText(conv)).toBe("It's fine.\nNext line — dash");
  });
});

describe('cleanBody (GitHub)', () => {
  it('removes attribution, checklists, details and HTML', () => {
    const body = [
      'This change adds retry logic to the uploader.',
      '- [x] Tests pass',
      '<details><summary>Log</summary>noise</details>',
      '<!-- hidden -->',
      '🤖 Generated with [Claude Code](https://claude.com/claude-code)',
      'Co-Authored-By: Someone <x@y.z>',
    ].join('\n');
    const out = cleanBody(body);
    expect(out).toContain('retry logic');
    expect(out).not.toMatch(/Generated with|Co-Authored-By|Tests pass|noise|hidden/);
  });
});

describe('englishShare (GitHub)', () => {
  it('separates English prose from other languages', async () => {
    const { englishShare } = await import('../../../scripts/corpus/fetch-github-ai.mjs');
    expect(englishShare('This change moves the retry logic into the uploader and adds a test for it.')).toBeGreaterThan(0.08);
    expect(englishShare('Adiciona a pasta com o laboratório completo da aula e recebe o token do Google.')).toBeLessThan(0.08);
  });
});
