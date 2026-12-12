import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  addList, renameList, removeList, restoreList,
  addItem, toggleItem, removeItem, restoreItem, clearDone, newId,
  type List, type Item,
} from './lib/lists';
import { loadLists, saveLists, loadTheme, saveTheme, type Theme } from './lib/storage';
import { Home } from './screens/Home';
import { ListDetail } from './screens/ListDetail';
import { Sheet, Toast, IconMoon, IconSearch } from './components/ui';

interface Undo { message: string; run: () => void }

export default function App() {
  const initial = useRef(loadLists());
  const [lists, setLists] = useState<List[]>(initial.current.lists);
  const [storageError, setStorageError] = useState<string | null>(initial.current.error);
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [newListOpen, setNewListOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [undo, setUndo] = useState<Undo | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const err = saveLists(lists);
    setStorageError(err);
  }, [lists]);

  const open = lists.find((l) => l.id === openId) ?? null;

  const createList = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const id = newId();
    setLists((ls) => addList(ls, newName, id));
    setNewName('');
    setNewListOpen(false);
    setOpenId(id);
  };

  const deleteList = (list: List) => {
    const index = lists.findIndex((l) => l.id === list.id);
    setLists((ls) => removeList(ls, list.id));
    setOpenId(null);
    setUndo({ message: `“${list.name}” deleted`, run: () => setLists((ls) => restoreList(ls, list, index)) });
  };

  const removeOne = (listId: string, itemId: string) => {
    const list = lists.find((l) => l.id === listId);
    const index = list?.items.findIndex((i) => i.id === itemId) ?? -1;
    const item: Item | undefined = list?.items[index];
    if (!item) return;
    setLists((ls) => removeItem(ls, listId, itemId));
    setUndo({ message: `“${item.text}” removed`, run: () => setLists((ls) => restoreItem(ls, listId, item, index)) });
  };

  const clearListDone = (listId: string) => {
    const { lists: after, removed } = clearDone(lists, listId);
    if (!removed.length) return;
    setLists(after);
    setUndo({
      message: `${removed.length} done item${removed.length > 1 ? 's' : ''} cleared`,
      run: () => setLists((ls) => {
        let next = ls;
        for (const r of removed) next = restoreItem(next, listId, r.item, r.index);
        return next;
      }),
    });
  };

  const flipTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveTheme(next);
  };

  return (
    <div className="app">
      {storageError && <div className="banner" role="alert">{storageError}</div>}

      <div className="header-actions" style={{ justifyContent: 'flex-end', marginBottom: 'var(--space-sm)' }}>
        <button
          className="btn btn-icon"
          aria-label={searchOpen ? 'Close search' : 'Search every list'}
          aria-pressed={searchOpen}
          onClick={() => { setSearchOpen(!searchOpen); setQuery(''); setOpenId(null); }}
        >
          <IconSearch />
        </button>
        <button className="btn btn-icon" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} onClick={flipTheme}>
          <IconMoon dark={theme === 'dark'} />
        </button>
      </div>

      {searchOpen && (
        <input
          className="input"
          style={{ marginBottom: 'var(--space-md)' }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search every list…"
          aria-label="Search every list"
          autoFocus
        />
      )}

      {open && !searchOpen ? (
        <ListDetail
          list={open}
          onBack={() => setOpenId(null)}
          onAdd={(text) => setLists((ls) => addItem(ls, open.id, text, newId()))}
          onToggle={(itemId) => setLists((ls) => toggleItem(ls, open.id, itemId))}
          onRemoveItem={(itemId) => removeOne(open.id, itemId)}
          onClearDone={() => clearListDone(open.id)}
          onRename={(name) => setLists((ls) => renameList(ls, open.id, name))}
          onDeleteList={() => deleteList(open)}
        />
      ) : (
        <Home
          lists={lists}
          query={searchOpen ? query : ''}
          onOpen={setOpenId}
          onNewList={() => setNewListOpen(true)}
          onToggleHit={(listId, itemId) => setLists((ls) => toggleItem(ls, listId, itemId))}
          onRemoveHit={removeOne}
        />
      )}

      {newListOpen && (
        <Sheet title="New list" onClose={() => setNewListOpen(false)}>
          <form onSubmit={createList} style={{ display: 'grid', gap: 'var(--space-md)' }}>
            <div className="field">
              <label htmlFor="new-list-name">Name</label>
              <input
                id="new-list-name"
                className="input"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Shopping, Packing, To-do…"
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={!newName.trim()}>Make list</button>
          </form>
        </Sheet>
      )}

      {undo && <Toast message={undo.message} onUndo={undo.run} onClose={() => setUndo(null)} />}
    </div>
  );
}
