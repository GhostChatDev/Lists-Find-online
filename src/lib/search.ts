/** Build the web-search link for an item. Pure: nothing is opened here.
 *  The UI opens it in a new tab only when the person taps Find online. */
export function buildSearchUrl(text: string): string | null {
  const q = text.trim().slice(0, 300);
  if (!q) return null;
  return `https://duckduckgo.com/?q=${encodeURIComponent(q)}`;
}
