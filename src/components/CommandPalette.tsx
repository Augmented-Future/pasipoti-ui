import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Input } from './Input';
import { Modal } from './Modal';
import { focusRing } from './focusRing';

export interface CommandPaletteItem {
  id: string;
  /** What people search and read: for a menu item, its path ("Format › Text › Bold"). */
  label: string;
  /** Right-aligned keyboard hint. Display only. */
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: CommandPaletteItem[];
  title?: string;
  /** Visible label of the search box. */
  label?: string;
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText?: string;
  /** Most rows shown at once. Default 12. */
  limit?: number;
}

/*
 * "Search the menus": a dialog with one box. Typing narrows the list, Enter runs the first row, a click runs any row.
 * The kit does not know what the items are; the app hands them in (the Docs app lists every runnable menu item).
 */
export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  items,
  title = 'Search',
  label = 'What do you want to do?',
  placeholder,
  emptyText = 'Nothing matches that.',
  limit = 12,
}) => {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (q ? items.filter((i) => i.label.toLowerCase().includes(q)) : items).slice(0, q ? limit : Math.min(limit, 8));
  }, [items, query, limit]);

  const run = (item: CommandPaletteItem) => {
    onClose();
    // After the dialog has closed and given focus back, so the command acts on the page, not on the dialog.
    setTimeout(item.onSelect, 0);
  };

  return (
    <Modal open={open} title={title} size="sm" onClose={onClose} initialFocusRef={input}>
      <Input
        ref={input}
        label={label}
        value={query}
        placeholder={placeholder}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && shown[0]) {
            // The dialog closes and hands focus back to the page on this very key press; without this the same Enter would then
            // be typed into the page as a new line.
            e.preventDefault();
            run(shown[0]);
          }
        }}
      />
      <ul className="mt-3 max-h-72 overflow-y-auto">
        {shown.length === 0 ? (
          <li className="py-3 text-sm text-fg-subtle">{emptyText}</li>
        ) : (
          shown.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => run(item)}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-sm text-fg hover:bg-surface-neutral ${focusRing}`}
              >
                <span className="truncate">{item.label}</span>
                {item.shortcut ? <span className="shrink-0 text-xs text-fg-subtle">{item.shortcut}</span> : null}
              </button>
            </li>
          ))
        )}
      </ul>
    </Modal>
  );
};
CommandPalette.displayName = 'PasipotiCommandPalette';
