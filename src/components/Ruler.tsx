import React, { useRef, useState } from 'react';
import { focusRing } from './focusRing';

export type RulerUnit = 'cm' | 'in';
export interface RulerMargins {
  /** Left margin in millimetres (distance from the left edge of the page). */
  start: number;
  /** Right margin in millimetres (distance from the right edge of the page). */
  end: number;
}

export interface RulerProps extends RulerMargins {
  /** Page width in millimetres. The ruler fills its container; the container should be the page's width. */
  length: number;
  unit?: RulerUnit;
  /** Fires on every pointer move or key press with the margins as they would be. Use it to preview. */
  onChange?: (next: RulerMargins) => void;
  /** Fires once when a drag is released or a key is pressed: the moment to save. */
  onCommit?: (next: RulerMargins) => void;
  /** Shows the ruler but lets nobody move the margins (a viewer). */
  disabled?: boolean;
  /** Narrowest the text area may get, in mm. Default 30. */
  minText?: number;
  /**
   * Left indent of the current paragraph, in mm from the left margin. Give it (with `indentStep`) to show an indent marker
   * under the ruler; leave it out for a ruler with margins only.
   */
  indent?: number;
  /** The indent moves in whole steps of this many mm (the editor stores indent as a level, not a length). */
  indentStep?: number;
  /** Fires while the marker is dragged or a key is pressed, with the snapped indent in mm. */
  onIndentChange?: (mm: number) => void;
  /** Fires once on release or key press: the moment to apply it. */
  onIndentCommit?: (mm: number) => void;
  /**
   * First-line indent of the current paragraph, in mm RELATIVE to the left indent (negative = hanging). Give it (with `indent`) to show the
   * second, upper marker Google Docs has. Moves in the same `indentStep`.
   */
  firstLine?: number;
  onFirstLineChange?: (mm: number) => void;
  onFirstLineCommit?: (mm: number) => void;
  firstLineLabel?: string;
  /**
   * Tab stops of the current paragraph, in mm from the left margin. Give it (with `onTabStopsChange`) and the ruler lets people click its lower
   * half to add a stop, drag a stop to move it, and double-click or press Delete on one to remove it.
   */
  tabStops?: number[];
  onTabStopsChange?: (next: number[]) => void;
  /**
   * Type of each stop, keyed by its whole-mm position (a stop not listed is a left stop). Give it with `onTabStopKindChange` and a click on
   * a stop (without dragging) cycles left, centre, right, decimal; the keys L, C, R and D set one directly.
   */
  tabStopKinds?: Record<string, 'left' | 'center' | 'right' | 'decimal'>;
  onTabStopKindChange?: (mm: number, kind: 'left' | 'center' | 'right' | 'decimal') => void;
  tabStopLabel?: string;
  indentLabel?: string;
  startLabel?: string;
  endLabel?: string;
  className?: string;
}

const round = (n: number) => Math.round(n * 10) / 10;

function format(mm: number, unit: RulerUnit): string {
  return unit === 'in' ? `${round(mm / 25.4 * 100) / 100} in` : `${round(mm / 10 * 100) / 100} cm`;
}

/*
 * A page ruler (the strip above a word-processor page): ticks and numbers counted from the left margin, the margins
 * shaded, and a handle on each margin that can be dragged or moved with the arrow keys (Shift = bigger steps).
 *
 * It draws in percentages of its own width, so it stays true at any zoom: put it in a box as wide as the page.
 * The handles are `role="slider"`s with spoken values, so the margins can be changed without a mouse.
 */
export const Ruler: React.FC<RulerProps> = ({
  length,
  start,
  end,
  unit = 'cm',
  onChange,
  onCommit,
  disabled = false,
  minText = 30,
  indent,
  indentStep = 10,
  onIndentChange,
  onIndentCommit,
  firstLine,
  onFirstLineChange,
  onFirstLineCommit,
  firstLineLabel = 'First line indent',
  tabStops,
  onTabStopsChange,
  tabStopKinds,
  onTabStopKindChange,
  tabStopLabel = 'Tab stop',
  indentLabel = 'Left indent',
  startLabel = 'Left margin',
  endLabel = 'Right margin',
  className = '',
}) => {
  const box = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<'start' | 'end' | 'indent' | 'firstLine' | null>(null);
  const lastIndent = useRef(0);
  const lastFirst = useRef(0);

  const unitMm = unit === 'in' ? 25.4 : 10;
  const pct = (mm: number) => `${(mm / length) * 100}%`;

  const clamp = (which: 'start' | 'end', mm: number, cur: RulerMargins): RulerMargins => {
    if (which === 'start') return { start: round(Math.min(Math.max(0, mm), length - cur.end - minText)), end: cur.end };
    return { start: cur.start, end: round(Math.min(Math.max(0, length - mm), length - cur.start - minText)) };
  };

  const mmAt = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * length;
  };

  const last = useRef<RulerMargins>({ start, end });
  last.current = drag ? last.current : { start, end };

  const maxIndent = Math.max(0, length - start - end - minText);
  const snapIndent = (mm: number) => Math.min(Math.floor(maxIndent / indentStep) * indentStep, Math.max(0, Math.round(mm / indentStep) * indentStep));
  const downIndent = (e: React.PointerEvent) => {
    if (disabled) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    lastIndent.current = indent ?? 0;
    setDrag('indent');
  };
  const keyIndent = (e: React.KeyboardEvent) => {
    if (disabled) return;
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = snapIndent((indent ?? 0) + dir * indentStep);
    onIndentChange?.(next);
    onIndentCommit?.(next);
  };

  // First line: relative to the left indent, from a hanging indent (its first line at the margin) up to the right limit.
  const snapFirst = (mm: number) => {
    const base = indent ?? 0;
    const lo = Math.ceil(-base / indentStep) * indentStep;
    const hi = Math.floor((maxIndent - base) / indentStep) * indentStep;
    return Math.min(hi, Math.max(lo, Math.round(mm / indentStep) * indentStep));
  };
  const downFirst = (e: React.PointerEvent) => {
    if (disabled) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    lastFirst.current = firstLine ?? 0;
    setDrag('firstLine');
  };
  const keyFirst = (e: React.KeyboardEvent) => {
    if (disabled) return;
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = snapFirst((firstLine ?? 0) + dir * indentStep);
    onFirstLineChange?.(next);
    onFirstLineCommit?.(next);
  };

  // Tab stops: snapped to 1 mm, kept inside the text area, sorted and without duplicates.
  const textWidth = length - start - end;
  const normTabs = (list: number[]) => Array.from(new Set(list.map((v) => Math.round(Math.min(textWidth, Math.max(1, v)))))).sort((a, b) => a - b);
  const [tabDrag, setTabDrag] = useState<number | null>(null);
  const tabsRef = useRef<number[]>([]);
  const tabDownAt = useRef<number | null>(null);
  tabsRef.current = tabStops ?? [];
  const addTab = (e: React.MouseEvent) => {
    if (disabled || !onTabStopsChange || !tabStops) return;
    if ((e.target as HTMLElement).closest('[role="slider"]')) return;
    const r = box.current!.getBoundingClientRect();
    // Only the lower half of the ruler adds a stop; the upper half belongs to the indent markers.
    if (e.clientY < r.top + r.height / 2) return;
    onTabStopsChange(normTabs([...tabStops, mmAt(e.clientX) - start]));
  };

  const down = (which: 'start' | 'end') => (e: React.PointerEvent) => {
    if (disabled) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    last.current = { start, end };
    setDrag(which);
  };
  const move = (e: React.PointerEvent) => {
    if (!drag) return;
    if (tabDrag !== null) return;
    if (drag === 'firstLine') {
      const mm = snapFirst(mmAt(e.clientX) - start - (indent ?? 0));
      lastFirst.current = mm;
      onFirstLineChange?.(mm);
      return;
    }
    if (drag === 'indent') {
      const mm = snapIndent(mmAt(e.clientX) - start);
      lastIndent.current = mm;
      onIndentChange?.(mm);
      return;
    }
    const next = clamp(drag, mmAt(e.clientX), last.current);
    last.current = next;
    onChange?.(next);
  };
  const up = () => {
    if (!drag) return;
    const was = drag;
    setDrag(null);
    if (was === 'firstLine') onFirstLineCommit?.(lastFirst.current);
    else if (was === 'indent') onIndentCommit?.(lastIndent.current);
    else onCommit?.(last.current);
  };
  const key = (which: 'start' | 'end') => (e: React.KeyboardEvent) => {
    if (disabled) return;
    const step = e.shiftKey ? 5 : 1;
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const cur = { start, end };
    const pos = which === 'start' ? start : length - end;
    const next = clamp(which, pos + dir * step, cur);
    onChange?.(next);
    onCommit?.(next);
  };

  // Ticks every 1/8 inch or 1 mm counted from the left margin, so "0" sits on the margin like Google's ruler.
  const minor = unit === 'in' ? 25.4 / 8 : 1;
  const ticks: { mm: number; kind: 'major' | 'mid' | 'minor'; n?: number }[] = [];
  const kFrom = -Math.floor(start / minor);
  const kTo = Math.floor((length - start) / minor);
  const perUnit = Math.round(unitMm / minor);
  for (let k = kFrom; k <= kTo; k++) {
    const mm = start + k * minor;
    if (mm < 0 || mm > length) continue;
    const inUnit = ((k % perUnit) + perUnit) % perUnit;
    if (inUnit === 0) ticks.push({ mm, kind: 'major', n: Math.abs(k / perUnit) });
    else if (inUnit * 2 === perUnit) ticks.push({ mm, kind: 'mid' });
    else ticks.push({ mm, kind: 'minor' });
  }

  const handle = (which: 'start' | 'end') => {
    const pos = which === 'start' ? start : length - end;
    const value = which === 'start' ? start : end;
    return (
      <div
        role="slider"
        aria-label={which === 'start' ? startLabel : endLabel}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={Math.round(length - minText)}
        aria-valuenow={Math.round(value)}
        aria-valuetext={format(value, unit)}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        onPointerDown={down(which)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key(which)}
        title={`${which === 'start' ? startLabel : endLabel}: ${format(value, unit)}`}
        className={`absolute top-0 h-full w-3 -translate-x-1/2 touch-none select-none ${disabled ? 'cursor-default' : 'cursor-ew-resize'} ${focusRing}`}
        style={{ left: pct(pos) }}
      >
        <span className={`absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 rounded-sm ${disabled ? 'bg-fg-subtle' : 'bg-action-primary'} ${drag === which ? 'opacity-100' : 'opacity-80'}`} />
      </div>
    );
  };

  return (
    <div
      ref={box}
      role="group"
      aria-label="Page ruler"
      onClick={addTab}
      className={`relative h-6 w-full overflow-hidden rounded-sm border border-stroke bg-surface-raised ${className}`.trim()}
    >
      <div className="absolute inset-y-0 left-0 bg-surface-neutral" style={{ width: pct(start) }} aria-hidden="true" />
      <div className="absolute inset-y-0 right-0 bg-surface-neutral" style={{ width: pct(end) }} aria-hidden="true" />
      <div aria-hidden="true" className="absolute inset-0">
        {ticks.map((t) =>
          t.kind === 'major' ? (
            <React.Fragment key={t.mm}>
              {t.n ? (
                <span className="absolute top-0.5 -translate-x-1/2 text-[10px] leading-none text-fg-subtle" style={{ left: pct(t.mm) }}>
                  {t.n}
                </span>
              ) : (
                <span className="absolute bottom-0 h-2 w-px bg-fg-subtle" style={{ left: pct(t.mm) }} />
              )}
            </React.Fragment>
          ) : (
            <span
              key={t.mm}
              className={`absolute bottom-0 w-px ${t.kind === 'mid' ? 'h-2 bg-fg-subtle' : 'h-1 bg-stroke-input'}`}
              style={{ left: pct(t.mm) }}
            />
          ),
        )}
      </div>
      {/* A click on the ruler adds a tab stop; this does it from the keyboard (FE-021). Its arrows then move it. */}
      {onTabStopsChange && tabStops && !disabled && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTabStopsChange(normTabs([...tabStops, (length - start - end) / 2]));
          }}
          className={`sr-only focus:not-sr-only focus:absolute focus:left-1 focus:top-0 focus:z-10 focus:rounded-sm focus:bg-surface-raised focus:px-2 focus:text-caption focus:text-fg ${focusRing}`}
        >
          Add tab stop
        </button>
      )}
      {handle('start')}
      {handle('end')}
      {indent !== undefined && (
        <div
          role="slider"
          aria-label={indentLabel}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={Math.round(maxIndent)}
          aria-valuenow={Math.round(indent)}
          aria-valuetext={format(indent, unit)}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          onPointerDown={downIndent}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={keyIndent}
          title={`${indentLabel}: ${format(indent, unit)}`}
          className={`absolute bottom-0 h-3 w-3 -translate-x-1/2 touch-none select-none ${disabled ? 'cursor-default' : 'cursor-ew-resize'} ${focusRing}`}
          style={{ left: pct(start + indent) }}
        >
          <span
            className={`absolute left-1/2 bottom-0 -translate-x-1/2 border-x-[5px] border-t-[8px] border-x-transparent ${disabled ? 'border-t-fg-subtle' : 'border-t-action-primary'}`}
          />
        </div>
      )}
      {indent !== undefined && firstLine !== undefined && (
        <div
          role="slider"
          aria-label={firstLineLabel}
          aria-orientation="horizontal"
          aria-valuemin={Math.round(-indent)}
          aria-valuemax={Math.round(maxIndent - indent)}
          aria-valuenow={Math.round(firstLine)}
          aria-valuetext={format(firstLine, unit)}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          onPointerDown={downFirst}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={keyFirst}
          title={`${firstLineLabel}: ${format(firstLine, unit)}`}
          className={`absolute top-0 h-3 w-3 -translate-x-1/2 touch-none select-none ${disabled ? 'cursor-default' : 'cursor-ew-resize'} ${focusRing}`}
          style={{ left: pct(start + indent + firstLine) }}
        >
          <span
            className={`absolute left-1/2 top-0 -translate-x-1/2 border-x-[5px] border-t-[6px] border-x-transparent ${disabled ? 'border-t-fg-subtle' : 'border-t-action-primary'}`}
          />
        </div>
      )}
      {tabStops?.map((t, i) => (
        <div
          key={`${t}-${i}`}
          role="slider"
          aria-label={`${tabStopLabel} ${i + 1}`}
          aria-orientation="horizontal"
          aria-valuemin={1}
          aria-valuemax={Math.round(textWidth)}
          aria-valuenow={Math.round(t)}
          aria-valuetext={tabStopKinds?.[String(Math.round(t))] ? `${format(t, unit)}, ${tabStopKinds[String(Math.round(t))]}` : format(t, unit)}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          title={`${tabStopLabel}: ${format(t, unit)} (${tabStopKinds?.[String(Math.round(t))] ?? 'left'}; click to change type, double-click to remove)`}
          onPointerDown={(e) => {
            if (disabled) return;
            e.preventDefault();
            e.stopPropagation();
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            tabDownAt.current = tabsRef.current[i];
            setTabDrag(i);
          }}
          onPointerMove={(e) => {
            if (tabDrag !== i || !onTabStopsChange) return;
            const next = [...tabsRef.current];
            next[i] = Math.round(Math.min(textWidth, Math.max(1, mmAt(e.clientX) - start)));
            onTabStopsChange(next);
          }}
          onPointerUp={() => {
            if (tabDrag === i) {
              setTabDrag(null);
              onTabStopsChange?.(normTabs(tabsRef.current));
              // Released where it was pressed: a click, which steps the stop's type.
              if (tabDownAt.current === tabsRef.current[i] && onTabStopKindChange) {
                const order = ['left', 'center', 'right', 'decimal'] as const;
                const now = tabStopKinds?.[String(Math.round(t))] ?? 'left';
                onTabStopKindChange(Math.round(t), order[(order.indexOf(now) + 1) % order.length]);
              }
            }
          }}
          onDoubleClick={() => !disabled && onTabStopsChange?.(tabsRef.current.filter((_, j) => j !== i))}
          onKeyDown={(e) => {
            if (disabled || !onTabStopsChange) return;
            const typed = ({ l: 'left', c: 'center', r: 'right', d: 'decimal' } as const)[e.key.toLowerCase() as 'l'];
            if (typed && onTabStopKindChange && !e.ctrlKey && !e.metaKey && !e.altKey) {
              e.preventDefault();
              onTabStopKindChange(Math.round(t), typed);
              return;
            }
            if (e.key === 'Delete' || e.key === 'Backspace') {
              e.preventDefault();
              onTabStopsChange(tabsRef.current.filter((_, j) => j !== i));
            }
            const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            if (dir) {
              e.preventDefault();
              const next = [...tabsRef.current];
              next[i] = Math.min(textWidth, Math.max(1, next[i] + dir * (e.shiftKey ? 5 : 1)));
              onTabStopsChange(normTabs(next));
            }
          }}
          className={`absolute bottom-0 h-3 w-3 -translate-x-1/2 touch-none select-none ${disabled ? 'cursor-default' : 'cursor-ew-resize'} ${focusRing}`}
          style={{ left: pct(start + t) }}
        >
          {(() => {
            const kind = tabStopKinds?.[String(Math.round(t))] ?? 'left';
            const c = disabled ? 'bg-fg-subtle' : 'bg-action-primary';
            return (
              <>
                <span className={`absolute bottom-0.5 left-1/2 h-2 w-[2px] -translate-x-1/2 ${c}`} />
                {/* the foot of the L points right for a left stop, left for a right stop, both ways for centre and decimal */}
                {kind === 'left' && <span className={`absolute bottom-0.5 left-1/2 h-[2px] w-[6px] ${c}`} />}
                {kind === 'right' && <span className={`absolute bottom-0.5 right-1/2 h-[2px] w-[6px] ${c}`} />}
                {(kind === 'center' || kind === 'decimal') && <span className={`absolute bottom-0.5 left-1/2 h-[2px] w-[10px] -translate-x-1/2 ${c}`} />}
                {kind === 'decimal' && <span className={`absolute bottom-[7px] left-1/2 ml-[3px] h-[2px] w-[2px] ${c}`} />}
              </>
            );
          })()}
        </div>
      ))}
    </div>
  );
};
Ruler.displayName = 'PasipotiRuler';
