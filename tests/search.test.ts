import { describe, expect, it } from 'vitest';
import { buildSearchUrl } from '../src/lib/search';

describe('buildSearchUrl', () => {
  it('builds a DuckDuckGo search link for a plain item', () => {
    expect(buildSearchUrl('good running shoes')).toBe(
      'https://duckduckgo.com/?q=good%20running%20shoes',
    );
  });

  it('trims surrounding whitespace', () => {
    expect(buildSearchUrl('  milk  ')).toBe('https://duckduckgo.com/?q=milk');
  });

  it('returns null for empty or whitespace-only text', () => {
    expect(buildSearchUrl('')).toBeNull();
    expect(buildSearchUrl('   ')).toBeNull();
  });

  it('encodes odd characters safely', () => {
    const url = buildSearchUrl('café & "crème" 50% #1');
    expect(url).toBe(
      'https://duckduckgo.com/?q=caf%C3%A9%20%26%20%22cr%C3%A8me%22%2050%25%20%231',
    );
    expect(() => new URL(url!)).not.toThrow();
  });

  it('caps very long items at 300 characters of query text', () => {
    const long = 'a'.repeat(1000);
    const url = buildSearchUrl(long)!;
    const q = new URL(url).searchParams.get('q')!;
    expect(q.length).toBe(300);
  });

  it('never searches on its own: it only returns a string', () => {
    // The function is pure; opening the tab is the UI's job, on tap only.
    expect(typeof buildSearchUrl('x')).toBe('string');
  });
});
