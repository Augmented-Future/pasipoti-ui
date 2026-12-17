import React, { useState } from 'react';
import { focusRing } from './focusRing';

export interface GridPickerProps {
  /** Rows offered. Default 10. */
  rows?: number;
  /** Columns offered. Default 10. */
  cols?: number;
  /** Called with the chosen size (1-based) on click or Enter. */
  onPick: (rows: number, cols: number) => void;
  /** Words under the grid for the hovered size. Default "3 × 3". */
  describe?: (rows: number, cols: number) => string;
  /** Accessible name of the grid. */
  'aria-label'?: string;
  className?: string;
}

/*
 * The "how big a table?" grid: move over it to light up rows x columns, click to choose. Reachable without a mouse too:
 * focus it, move with the arrow keys, press Enter. Whatever the grid cannot offer (a 25-row table) belongs in a number box
 * next to it.
 */
export const GridPicker: React.FC<GridPickerProps> = ({
  rows = 10,
  cols = 10,
  onPick,
  describe = (r, c) => `${r} × ${c}`,
  'aria-label': ariaLabel = 'Choose a size',
  className = '',
}) => {
  const [hot, setHot] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const shown = hot.r > 0 ? hot : { r: 1, c: 1 };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const cur = hot.r > 0 ? hot : { r: 1, c: 1 };
    const move = (dr: number, dc: number) => {
      e.preventDefault();
      setHot({ r: Math.min(rows, Math.max(1, cur.r + dr)), c: Math.min(cols, Math.max(1, cur.c + dc)) });
    };
    if (e.key === 'ArrowDown') move(1, 0);
    else if (e.key === 'ArrowUp') move(-1, 0);
    else if (e.key === 'ArrowRight') move(0, 1);
    else if (e.key === 'ArrowLeft') move(0, -1);
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPick(cur.r, cur.c);
    }
  };

  return (
    <div className={className}>
      <div
        role="group"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setHot({ r: 0, c: 0 })}
        className={`inline-grid gap-0.5 rounded-md p-1 ${focusRing}`}
        style={{ gridTemplateColumns: `repeat(${cols}, 1.25rem)` }}
      >
        {Array.from({ length: rows * cols }).map((_, i) => {
          const r = Math.floor(i / cols) + 1;
          const c = (i % cols) + 1;
          const on = hot.r > 0 && r <= hot.r && c <= hot.c;
          return (
            <span
              key={i}
              data-cell={`${r}x${c}`}
              onPointerEnter={() => setHot({ r, c })}
              onClick={() => onPick(r, c)}
              className={`h-5 w-5 cursor-pointer border ${on ? 'border-stroke-brand bg-surface-selected-subtle' : 'border-stroke bg-surface-raised'}`}
            />
          );
        })}
      </div>
      <p className="mt-1 text-sm text-fg-subtle" aria-live="polite">
        {describe(shown.r, shown.c)}
      </p>
    </div>
  );
};
GridPicker.displayName = 'PasipotiGridPicker';
