import { useState, type FormEvent } from 'react';
import type { List } from '../lib/lists';
import { progress } from '../lib/lists';
import { ItemRow } from '../components/ItemRow';
import { Mascot } from '../components/Mascot';
import { IconBack, IconTrash } from '../components/ui';

export function ListDetail({ list, onBack, onAdd, onToggle, onRemoveItem, onClearDone, onRename, onDeleteList }: {
  list: List;
  onBack: () => void;
  onAdd: (text: string) => void;
  onToggle: (itemId: string) => void;
  onRemoveItem: (itemId: string) => void;
  onClearDone: () => void;
  onRename: (name: string) => void;
  onDeleteList: () => void;
}) {
  const [text, setText] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(list.name);
  const { done, total } = progress(list);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(text);
    setText('');
  };

  return (
    <div>
      <div className="detail-head">
        <button className="btn btn-icon" aria-label="Back to all lists" onClick={onBack}><IconBack /></button>
        {renaming ? (
          <form
            className="add-bar"
            style={{ flex: 1, marginTop: 0 }}
            onSubmit={(e) => { e.preventDefault(); if (name.trim()) { onRename(name); setRenaming(false); } }}
          >
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} aria-label="List name" />
            <button className="btn btn-quiet" type="submit">Save</button>
          </form>
        ) : (
          <>
            <h1>{list.name}</h1>
            <button className="btn btn-ghost" onClick={() => { setName(list.name); setRenaming(true); }}>Rename</button>
            <button className="btn btn-icon" aria-label={`Delete list ${list.name}`} onClick={onDeleteList}><IconTrash /></button>
          </>
        )}
      </div>

      {total > 0 && (
        <div className="card" style={{ marginBottom: 'var(--space-md)' }}>
          <div className="list-card-top" style={{ marginBottom: 'var(--space-sm)' }}>
            <span className="badge">{done} / {total} done</span>
            {done > 0 && <button className="btn btn-ghost" style={{ minHeight: 36, fontSize: 14 }} onClick={onClearDone}>Clear done</button>}
          </div>
          <div className="progress-track" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label="Items done">
            <div className="progress-fill" style={{ width: total ? `${(done / total) * 100}%` : '0%' }} />
          </div>
        </div>
      )}

      <div className="card">
        {total === 0 ? (
          <div className="empty">
            <Mascot />
            <h2>Nothing here yet</h2>
            <p>Type the first thing below — milk, passport, charger — and it grows from there.</p>
          </div>
        ) : (
          list.items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onToggle={() => onToggle(item.id)}
              onRemove={() => onRemoveItem(item.id)}
            />
          ))
        )}
        <form className="add-bar" onSubmit={submit}>
          <input
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add an item…"
            aria-label="New item"
          />
          <button className="btn btn-primary" type="submit" disabled={!text.trim()}>Add</button>
        </form>
      </div>
      <p className="footer-note">The globe button opens a web search in a new tab — only when you tap it.</p>
    </div>
  );
}
