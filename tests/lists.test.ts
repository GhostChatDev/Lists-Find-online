import { describe, expect, it } from 'vitest';
import {
  addList, renameList, removeList, restoreList,
  addItem, toggleItem, removeItem, restoreItem, clearDone,
  searchAll, progress, type List,
} from '../src/lib/lists';

const empty: List[] = [];

describe('lists', () => {
  it('adds a list with a trimmed name and no items', () => {
    const lists = addList(empty, '  Shopping ', 'id1');
    expect(lists).toHaveLength(1);
    expect(lists[0]).toEqual({ id: 'id1', name: 'Shopping', items: [] });
  });

  it('ignores an empty name', () => {
    expect(addList(empty, '   ', 'id1')).toHaveLength(0);
  });

  it('renames a list', () => {
    const lists = renameList(addList(empty, 'A', '1'), '1', ' B ');
    expect(lists[0].name).toBe('B');
  });

  it('removes a list and restores it at its old place', () => {
    let lists = addList(addList(empty, 'A', '1'), 'B', '2');
    lists = removeList(lists, '1');
    expect(lists.map((l) => l.id)).toEqual(['2']);
    const removed: List = { id: '1', name: 'A', items: [] };
    lists = restoreList(lists, removed, 0);
    expect(lists.map((l) => l.id)).toEqual(['1', '2']);
  });
});

describe('items', () => {
  const base = addList(empty, 'Shopping', 'L1');

  it('adds an item, trimmed, at the end', () => {
    const lists = addItem(addItem(base, 'L1', 'milk', 'i1'), 'L1', ' eggs ', 'i2');
    expect(lists[0].items.map((i) => i.text)).toEqual(['milk', 'eggs']);
    expect(lists[0].items[0].done).toBe(false);
  });

  it('ignores empty item text', () => {
    expect(addItem(base, 'L1', '  ', 'i1')[0].items).toHaveLength(0);
  });

  it('toggles an item', () => {
    let lists = addItem(base, 'L1', 'milk', 'i1');
    lists = toggleItem(lists, 'L1', 'i1');
    expect(lists[0].items[0].done).toBe(true);
    lists = toggleItem(lists, 'L1', 'i1');
    expect(lists[0].items[0].done).toBe(false);
  });

  it('removes an item and restores it at its old index', () => {
    let lists = addItem(addItem(base, 'L1', 'a', 'i1'), 'L1', 'b', 'i2');
    const removed = lists[0].items[0];
    lists = removeItem(lists, 'L1', 'i1');
    expect(lists[0].items.map((i) => i.id)).toEqual(['i2']);
    lists = restoreItem(lists, 'L1', removed, 0);
    expect(lists[0].items.map((i) => i.id)).toEqual(['i1', 'i2']);
  });

  it('clears only done items and returns them for undo', () => {
    let lists = addItem(addItem(base, 'L1', 'a', 'i1'), 'L1', 'b', 'i2');
    lists = toggleItem(lists, 'L1', 'i1');
    const { lists: after, removed } = clearDone(lists, 'L1');
    expect(after[0].items.map((i) => i.id)).toEqual(['i2']);
    expect(removed.map((r) => r.item.id)).toEqual(['i1']);
    expect(removed[0].index).toBe(0);
  });

  it('progress counts done over total', () => {
    let lists = addItem(addItem(base, 'L1', 'a', 'i1'), 'L1', 'b', 'i2');
    lists = toggleItem(lists, 'L1', 'i1');
    expect(progress(lists[0])).toEqual({ done: 1, total: 2 });
    expect(progress({ id: 'x', name: 'x', items: [] })).toEqual({ done: 0, total: 0 });
  });
});

describe('searchAll', () => {
  it('finds items across every list, case-insensitive', () => {
    let lists = addList(addList(empty, 'Shopping', 'L1'), 'Packing', 'L2');
    lists = addItem(lists, 'L1', 'Milk', 'i1');
    lists = addItem(lists, 'L2', 'milk powder', 'i2');
    lists = addItem(lists, 'L2', 'socks', 'i3');
    const hits = searchAll(lists, 'MILK');
    expect(hits.map((h) => h.item.id)).toEqual(['i1', 'i2']);
    expect(hits[0].listName).toBe('Shopping');
  });

  it('returns nothing for an empty query', () => {
    const lists = addItem(addList(empty, 'A', 'L1'), 'L1', 'milk', 'i1');
    expect(searchAll(lists, '  ')).toHaveLength(0);
  });
});
