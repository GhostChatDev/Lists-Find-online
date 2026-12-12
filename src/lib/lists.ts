/** All list rules, as plain functions. Components only show and call these. */

export interface Item {
  id: string;
  text: string;
  done: boolean;
}

export interface List {
  id: string;
  name: string;
  items: Item[];
}

export interface SearchHit {
  listId: string;
  listName: string;
  item: Item;
}

const mapList = (lists: List[], id: string, fn: (l: List) => List): List[] =>
  lists.map((l) => (l.id === id ? fn(l) : l));

export function addList(lists: List[], name: string, id: string): List[] {
  const trimmed = name.trim();
  if (!trimmed) return lists;
  return [...lists, { id, name: trimmed, items: [] }];
}

export function renameList(lists: List[], id: string, name: string): List[] {
  const trimmed = name.trim();
  if (!trimmed) return lists;
  return mapList(lists, id, (l) => ({ ...l, name: trimmed }));
}

export function removeList(lists: List[], id: string): List[] {
  return lists.filter((l) => l.id !== id);
}

export function restoreList(lists: List[], list: List, index: number): List[] {
  const next = lists.filter((l) => l.id !== list.id);
  next.splice(Math.min(index, next.length), 0, list);
  return next;
}

export function addItem(lists: List[], listId: string, text: string, id: string): List[] {
  const trimmed = text.trim();
  if (!trimmed) return lists;
  return mapList(lists, listId, (l) => ({
    ...l,
    items: [...l.items, { id, text: trimmed, done: false }],
  }));
}

export function toggleItem(lists: List[], listId: string, itemId: string): List[] {
  return mapList(lists, listId, (l) => ({
    ...l,
    items: l.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)),
  }));
}

export function removeItem(lists: List[], listId: string, itemId: string): List[] {
  return mapList(lists, listId, (l) => ({
    ...l,
    items: l.items.filter((i) => i.id !== itemId),
  }));
}

export function restoreItem(lists: List[], listId: string, item: Item, index: number): List[] {
  return mapList(lists, listId, (l) => {
    const items = l.items.filter((i) => i.id !== item.id);
    items.splice(Math.min(index, items.length), 0, item);
    return { ...l, items };
  });
}

export function clearDone(
  lists: List[],
  listId: string,
): { lists: List[]; removed: { item: Item; index: number }[] } {
  const list = lists.find((l) => l.id === listId);
  if (!list) return { lists, removed: [] };
  const removed = list.items
    .map((item, index) => ({ item, index }))
    .filter((r) => r.item.done);
  return {
    lists: mapList(lists, listId, (l) => ({ ...l, items: l.items.filter((i) => !i.done) })),
    removed,
  };
}

export function searchAll(lists: List[], query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const list of lists) {
    for (const item of list.items) {
      if (item.text.toLowerCase().includes(q)) {
        hits.push({ listId: list.id, listName: list.name, item });
      }
    }
  }
  return hits;
}

export function progress(list: List): { done: number; total: number } {
  return { done: list.items.filter((i) => i.done).length, total: list.items.length };
}

export function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
