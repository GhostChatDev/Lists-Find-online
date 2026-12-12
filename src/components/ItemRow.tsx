import type { Item } from '../lib/lists';
import { buildSearchUrl } from '../lib/search';
import { IconGlobe, IconTrash } from './ui';

/** One item: tick, text, Find online (opens a web search only on tap), remove. */
export function ItemRow({ item, onToggle, onRemove }: {
  item: Item;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const url = buildSearchUrl(item.text);
  return (
    <div className={`row${item.done ? ' done' : ''}`}>
      <button
        className="tick"
        role="checkbox"
        aria-checked={item.done}
        aria-label={`${item.done ? 'Untick' : 'Tick'} ${item.text}`}
        onClick={onToggle}
      >
        <span>{item.done ? '✓' : ''}</span>
      </button>
      <span className="text">{item.text}</span>
      {url && (
        <a
          className="btn btn-icon"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Find ${item.text} online`}
          title="Find online"
        >
          <IconGlobe />
        </a>
      )}
      <button className="btn btn-icon" aria-label={`Remove ${item.text}`} onClick={onRemove}>
        <IconTrash />
      </button>
    </div>
  );
}
