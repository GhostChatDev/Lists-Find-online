import { beforeEach, describe, expect, it } from 'vitest';
import { loadLists, saveLists } from '../src/lib/storage';
import { addItem, addList } from '../src/lib/lists';

// A real key-value store standing in for localStorage: same API, same failures.
class MemoryStorage {
  private map = new Map<string, string>();
  getItem(k: string) { return this.map.has(k) ? this.map.get(k)! : null; }
  setItem(k: string, v: string) { this.map.set(k, String(v)); }
  removeItem(k: string) { this.map.delete(k); }
  fail = false;
}

let store: MemoryStorage;

beforeEach(() => {
  store = new MemoryStorage();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => { if (store.fail) throw new Error('blocked'); return store.getItem(k); },
    setItem: (k: string, v: string) => { if (store.fail) throw new Error('blocked'); store.setItem(k, v); },
    removeItem: (k: string) => store.removeItem(k),
  };
});

describe('storage round-trip (what a refresh does)', () => {
  it('saves lists and reads back exactly the same data', () => {
    let lists = addList([], 'Shopping', 'L1');
    lists = addItem(lists, 'L1', 'good running shoes', 'i1');
    expect(saveLists(lists)).toBeNull();
    const loaded = loadLists();
    expect(loaded.error).toBeNull();
    expect(loaded.lists).toEqual(lists);
  });

  it('starts empty and calm on a fresh device', () => {
    expect(loadLists()).toEqual({ lists: [], error: null });
  });

  it('says so plainly when the browser refuses to save', () => {
    store.fail = true;
    const msg = saveLists([]);
    expect(msg).toContain('could not save');
  });

  it('does not crash on corrupted saved data', () => {
    store.setItem('grove.lists.v1', '{"not":"a list array"}');
    const loaded = loadLists();
    expect(loaded.lists).toEqual([]);
    expect(loaded.error).toBeTruthy();
  });

  it('rejects items with the wrong shape instead of trusting them', () => {
    store.setItem('grove.lists.v1', JSON.stringify([{ id: 'x', name: 'X', items: [{ id: 1 }] }]));
    expect(loadLists().error).toBeTruthy();
  });

  it('keeps a backup of unreadable data before a new save can overwrite it', () => {
    const bad = JSON.stringify([{ id: 'x', name: 'X', items: [{ id: 1 }] }]);
    store.setItem('grove.lists.v1', bad);
    const loaded = loadLists();
    expect(loaded.error).toContain('copy was kept');
    // the person adds something; the first save overwrites the main key…
    expect(saveLists(addList([], 'New', 'L9'))).toBeNull();
    // …but the old data is still recoverable from the backup
    expect(store.getItem('grove.lists.backup')).toBe(bad);
  });

  it('warns plainly when unreadable data cannot be backed up', () => {
    store.setItem('grove.lists.v1', 'not json');
    const realSet = (globalThis as Record<string, unknown>).localStorage as { setItem: (k: string, v: string) => void };
    const orig = realSet.setItem.bind(realSet);
    realSet.setItem = (k: string, v: string) => {
      if (k === 'grove.lists.backup') throw new Error('full');
      orig(k, v);
    };
    expect(loadLists().error).toContain('will replace them');
  });
});
