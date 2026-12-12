import type { List } from '../lib/lists';
import { progress, searchAll } from '../lib/lists';
import { Mascot } from '../components/Mascot';
import { ItemRow } from '../components/ItemRow';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning,';
  if (h < 18) return 'Good afternoon,';
  return 'Good evening,';
}

export function Home({ lists, query, onOpen, onNewList, onToggleHit, onRemoveHit }: {
  lists: List[];
  query: string;
  onOpen: (listId: string) => void;
  onNewList: () => void;
  onToggleHit: (listId: string, itemId: string) => void;
  onRemoveHit: (listId: string, itemId: string) => void;
}) {
  const searching = query.trim().length > 0;
  const hits = searching ? searchAll(lists, query) : [];

  return (
    <div>
      <div className="header">
        <div>
          <p className="greeting">{greeting()}</p>
          <h1>Your lists</h1>
        </div>
      </div>

      {searching ? (
        <div className="card">
          {hits.length === 0 ? (
            <div className="empty">
              <Mascot />
              <h2>No matches</h2>
              <p>Nothing in your lists matches “{query.trim()}”. Try another word, or add it to a list.</p>
            </div>
          ) : (
            hits.map((hit) => (
              <div className="hit-row" key={`${hit.listId}-${hit.item.id}`}>
                <span className="where">{hit.listName}</span>
                <ItemRow
                  item={hit.item}
                  onToggle={() => onToggleHit(hit.listId, hit.item.id)}
                  onRemove={() => onRemoveHit(hit.listId, hit.item.id)}
                />
              </div>
            ))
          )}
        </div>
      ) : lists.length === 0 ? (
        <div className="card">
          <div className="empty">
            <Mascot size={96} />
            <h2>Plant your first list</h2>
            <p>Shopping, packing, to-do — kept on this device, no account. Every item gets a Find online button.</p>
            <button className="btn btn-primary" onClick={onNewList}>Make a list</button>
          </div>
        </div>
      ) : (
        <>
          <div className="lists-grid">
            {lists.map((list) => {
              const { done, total } = progress(list);
              const next = list.items.find((i) => !i.done);
              return (
                <button key={list.id} className="card list-card" onClick={() => onOpen(list.id)}>
                  <div className="list-card-top">
                    <h2>{list.name}</h2>
                    <span className="badge">{done}/{total}</span>
                  </div>
                  <p className="preview">{next ? next.text : total ? 'All done 🌿' : 'Empty — tap to add the first item'}</p>
                  <div className="progress-track" aria-hidden="true">
                    <div className="progress-fill" style={{ width: total ? `${(done / total) * 100}%` : '0%' }} />
                  </div>
                  <span className="count">{total === 0 ? 'No items yet' : `${total - done} left`}</span>
                </button>
              );
            })}
          </div>
          <div className="section-head">
            <span />
            <button className="btn btn-primary" onClick={onNewList}>New list</button>
          </div>
        </>
      )}
      <p className="footer-note">Everything stays on this device. Nothing is searched until you tap Find online.</p>
    </div>
  );
}
