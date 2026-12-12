/** Saving to the device. If the browser can't save, say so plainly (promise 3). */
import type { List } from './lists';

const KEY = 'grove.lists.v1';
const BACKUP_KEY = 'grove.lists.backup';
const THEME_KEY = 'grove.theme';

export interface LoadResult {
  lists: List[];
  error: string | null;
}

function isList(x: unknown): x is List {
  if (typeof x !== 'object' || x === null) return false;
  const l = x as List;
  return (
    typeof l.id === 'string' &&
    typeof l.name === 'string' &&
    Array.isArray(l.items) &&
    l.items.every(
      (i) =>
        typeof i === 'object' && i !== null &&
        typeof i.id === 'string' && typeof i.text === 'string' && typeof i.done === 'boolean',
    )
  );
}

export function loadLists(): LoadResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return { lists: [], error: 'This browser is not letting Grove read saved lists.' };
  }
  if (!raw) return { lists: [], error: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  if (!Array.isArray(parsed) || !parsed.every(isList)) {
    // Keep the unreadable data before any new save can overwrite it.
    try {
      localStorage.setItem(BACKUP_KEY, raw);
      return { lists: [], error: 'Saved lists could not be read. A copy was kept on this device; starting fresh.' };
    } catch {
      return { lists: [], error: 'Saved lists could not be read and no backup could be made. Adding anything now will replace them.' };
    }
  }
  return { lists: parsed, error: null };
}

/** Returns null on success, or a plain message when saving failed. */
export function saveLists(lists: List[]): string | null {
  try {
    localStorage.setItem(KEY, JSON.stringify(lists));
    return null;
  } catch {
    return 'Grove could not save on this device. Your changes are here now but may be lost when you close the tab.';
  }
}

export type Theme = 'light' | 'dark';

export function loadTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* fall through */ }
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch { /* the theme still works for this visit */ }
  document.documentElement.dataset.theme = theme;
}
