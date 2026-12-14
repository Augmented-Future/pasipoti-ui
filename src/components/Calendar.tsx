import * as React from 'react';
import { focusRing } from './focusRing';
import { transition } from './motion';

/* ---------- ISO date helpers (yyyy-mm-dd, local calendar days, no time zones involved) ---------- */

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parses a strict `yyyy-mm-dd` string into a local Date (noon-safe, DST-proof). Returns null when invalid. */
export function parseISODate(iso: string | undefined | null): Date | null {
  if (!iso) return null;
  const m = ISO_RE.exec(iso);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const date = new Date(y, mo - 1, d, 12);
  date.setFullYear(y);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  return date;
}

export function toISODate(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, n: number): Date {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + n);
  return d;
}

/** Adds months, clamping the day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(date: Date, n: number): Date {
  const d = new Date(date.getTime());
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d;
}

export function todayISO(): string {
  return toISODate(new Date());
}

/* ---------- Calendar ---------- */

export interface DateRange {
  start?: string;
  end?: string;
}

export interface CalendarLabels {
  previousMonth?: string;
  nextMonth?: string;
  today?: string;
}

export interface CalendarProps {
  /** `single` (default) or `range`. */
  mode?: 'single' | 'range';
  /** Selected day, `yyyy-mm-dd` (mode single). */
  value?: string;
  onChange?: (value: string) => void;
  /** Selected range (mode range). `end` is undefined while the user is mid-selection. */
  range?: DateRange;
  onRangeChange?: (range: DateRange) => void;
  /** Earliest / latest selectable day, `yyyy-mm-dd`. */
  min?: string;
  max?: string;
  /** Extra rule for disabling days. */
  isDateDisabled?: (iso: string) => boolean;
  /** 0 = Sunday ... 6 = Saturday. Default 1 (Monday). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** BCP 47 locale for month and weekday names. Default: the browser locale. */
  locale?: string;
  /** Month shown first (any day inside it), `yyyy-mm-dd`. Defaults to the selection or today. */
  defaultMonth?: string;
  /** 1 (default) or 2 side by side. */
  months?: 1 | 2;
  /** Move focus into the grid on mount (used when it opens inside a popover). */
  autoFocus?: boolean;
  labels?: CalendarLabels;
  /**
   * Today as `yyyy-mm-dd`. Pass it when "today" must follow a time zone other than the device's
   * (e.g. the school's). Default: the device's local date.
   */
  today?: string;
  /** Called when the visible month changes (arrows, keyboard, PageUp/PageDown). Gets the first day of the first visible month, `yyyy-mm-01`: load that month's events here. */
  onMonthChange?: (month: string) => void;
  /** Hide the previous/next arrows (the caller drives the month, e.g. with its own header or `defaultMonth`). The month title stays. */
  hideNav?: boolean;
  /** Tighter cells (32px) for small panels and sidebars. Touch screens always keep 44px day cells. */
  compact?: boolean;
  /** A small marker inside a day cell (a dot, a count) drawn under the number. Keep it decorative: say what it means in `dayTitle`. */
  renderDayExtra?: (iso: string, state: { selected: boolean; disabled: boolean; today: boolean }) => React.ReactNode;
  /** Tooltip text for a day (e.g. an alternate-calendar date or "3 events"). It is also read by screen readers as part of the day's name. */
  dayTitle?: (iso: string) => string | undefined;
  /** Accessible name for the group. */
  'aria-label'?: string;
  className?: string;
}

const defaultLabels: Required<CalendarLabels> = {
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  today: 'today',
};

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      <path
        d={dir === 'left' ? 'M12 5l-5 5 5 5' : 'M8 5l5 5-5 5'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function monthStart(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1, 12);
}

const cellFull = 'h-10 w-10 pointer-coarse:h-11 pointer-coarse:w-11';
const cellCompact = 'h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11';

const navShared = `pointer-coarse:h-11 pointer-coarse:w-11 inline-flex items-center justify-center rounded-md text-fg hover:bg-surface-neutral disabled:text-fg-disabled disabled:hover:bg-transparent disabled:cursor-not-allowed ${focusRing}`;
const navBtn = `h-10 w-10 ${navShared}`;
const navBtnCompact = `h-8 w-8 ${navShared}`;

export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  (
    {
      mode = 'single',
      value,
      onChange,
      range,
      onRangeChange,
      min,
      max,
      isDateDisabled,
      weekStartsOn = 1,
      locale,
      defaultMonth,
      months = 1,
      autoFocus,
      labels,
      today: todayProp,
      onMonthChange,
      hideNav = false,
      compact = false,
      renderDayExtra,
      dayTitle,
      'aria-label': ariaLabel = 'Calendar',
      className = '',
    },
    ref,
  ) => {
    const L = { ...defaultLabels, ...labels };
    const uid = React.useId();
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const today = parseISODate(todayProp) ? (todayProp as string) : todayISO();
    const minD = parseISODate(min);
    const maxD = parseISODate(max);

    const anchorDate =
      parseISODate(defaultMonth) ??
      parseISODate(mode === 'range' ? range?.start : value) ??
      parseISODate(today) ??
      new Date();
    const [view, setViewState] = React.useState<Date>(() => monthStart(anchorDate));
    const onMonthChangeRef = React.useRef(onMonthChange);
    onMonthChangeRef.current = onMonthChange;
    const setView = (d: Date) => {
      setViewState(d);
      if (d.getFullYear() !== view.getFullYear() || d.getMonth() !== view.getMonth()) {
        onMonthChangeRef.current?.(`${toISODate(d).slice(0, 8)}01`);
      }
    };
    const [focusIso, setFocusIso] = React.useState<string>(() => {
      const sel = parseISODate(mode === 'range' ? range?.start : value);
      return toISODate(sel ?? (parseISODate(today) as Date));
    });
    const [hover, setHover] = React.useState<string | null>(null);
    const wantFocus = React.useRef(!!autoFocus);

    const isDisabled = React.useCallback(
      (iso: string) => {
        const d = parseISODate(iso);
        if (!d) return true;
        if (minD && d < minD) return true;
        if (maxD && d > maxD) return true;
        return !!isDateDisabled?.(iso);
      },
      [minD, maxD, isDateDisabled],
    );

    // Focus the active day after keyboard navigation (or on mount when asked).
    React.useEffect(() => {
      if (!wantFocus.current) return;
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-iso="${focusIso}"]`);
      if (el) {
        el.focus();
        wantFocus.current = false;
      }
    }, [focusIso, view]);

    const showMonthOf = (d: Date) => {
      const first = view;
      const last = addMonths(view, months - 1);
      const ms = monthStart(d);
      if (ms < first) setView(ms);
      else if (ms > last) setView(addMonths(ms, -(months - 1)));
    };

    const moveFocus = (d: Date) => {
      wantFocus.current = true;
      setFocusIso(toISODate(d));
      showMonthOf(d);
    };

    const select = (iso: string) => {
      if (isDisabled(iso)) return;
      if (mode === 'single') {
        onChange?.(iso);
        return;
      }
      if (!range?.start || range.end) {
        onRangeChange?.({ start: iso, end: undefined });
      } else {
        const [a, b] = iso < range.start ? [iso, range.start] : [range.start, iso];
        onRangeChange?.({ start: a, end: b });
      }
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
      const cur = parseISODate(focusIso);
      if (!cur) return;
      let next: Date | null = null;
      const dow = (cur.getDay() - weekStartsOn + 7) % 7;
      switch (e.key) {
        case 'ArrowLeft':
          next = addDays(cur, -1);
          break;
        case 'ArrowRight':
          next = addDays(cur, 1);
          break;
        case 'ArrowUp':
          next = addDays(cur, -7);
          break;
        case 'ArrowDown':
          next = addDays(cur, 7);
          break;
        case 'PageUp':
          next = addMonths(cur, e.shiftKey ? -12 : -1);
          break;
        case 'PageDown':
          next = addMonths(cur, e.shiftKey ? 12 : 1);
          break;
        case 'Home':
          next = addDays(cur, -dow);
          break;
        case 'End':
          next = addDays(cur, 6 - dow);
          break;
        default:
          return;
      }
      e.preventDefault();
      moveFocus(next);
    };

    const monthFmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }), [locale]);
    const dayFmt = React.useMemo(
      () => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      [locale],
    );
    const weekdayShort = React.useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'short' }), [locale]);
    const weekdayLong = React.useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long' }), [locale]);
    const weekdays = Array.from({ length: 7 }, (_, i) => {
      // 2024-01-07 is a Sunday.
      const d = new Date(2024, 0, 7 + ((weekStartsOn + i) % 7), 12);
      return { short: weekdayShort.format(d), long: weekdayLong.format(d) };
    });

    const rs = range?.start;
    const re = range?.end ?? (range?.start && hover && hover >= range.start ? hover : undefined);
    const prevDisabled = !!minD && addDays(view, -1) < minD;
    const nextDisabled = !!maxD && addMonths(view, months) > maxD;

    // Keep a day reachable by Tab even when the focus day is hidden or disabled.
    const visibleFirst = toISODate(view);
    const visibleLast = toISODate(new Date(addMonths(view, months - 1).getFullYear(), addMonths(view, months - 1).getMonth() + 1, 0, 12));
    const tabIso =
      focusIso >= visibleFirst && focusIso <= visibleLast && !isDisabled(focusIso)
        ? focusIso
        : (() => {
            for (let d = parseISODate(visibleFirst) as Date; toISODate(d) <= visibleLast; d = addDays(d, 1)) {
              if (!isDisabled(toISODate(d))) return toISODate(d);
            }
            return null;
          })();

    const cellSize = compact ? cellCompact : cellFull;
    const renderMonth = (offset: number) => {
      const first = addMonths(view, offset);
      const y = first.getFullYear();
      const m = first.getMonth();
      const lead = (new Date(y, m, 1, 12).getDay() - weekStartsOn + 7) % 7;
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const cells: (number | null)[] = [
        ...Array.from({ length: lead }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
      ];
      while (cells.length % 7) cells.push(null);
      const rows: (number | null)[][] = [];
      for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
      const titleId = `${uid}-m${offset}`;
      return (
        <div key={offset} className="flex flex-col gap-2">
          <div
            id={titleId}
            aria-live="polite"
            className={`${compact ? 'h-8' : 'h-10'} pointer-coarse:h-11 flex items-center justify-center ${hideNav ? 'px-2' : 'px-12'} text-center text-sm font-medium text-fg capitalize tabular-nums`}
          >
            {monthFmt.format(first)}
          </div>
          <table role="grid" aria-labelledby={titleId} onKeyDown={onKeyDown} className="border-collapse max-w-full">
            <thead>
              <tr role="row">
                {weekdays.map((w) => (
                  <th key={w.long} role="columnheader" scope="col" abbr={w.long} className={`h-8 ${compact ? 'w-8' : 'w-10'} pointer-coarse:w-11 p-0 text-sm font-medium text-fg-subtle`}>
                    {w.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr role="row" key={ri}>
                  {row.map((day, ci) => {
                    if (day === null) return <td key={ci} role="gridcell" className={`${cellSize} p-0`} />;
                    const iso = toISODate(new Date(y, m, day, 12));
                    const disabled = isDisabled(iso);
                    const isStart = mode === 'range' ? iso === rs : false;
                    const isEnd = mode === 'range' ? iso === re : false;
                    const inRange = mode === 'range' && !!rs && !!re && iso > rs && iso < re;
                    const selected = mode === 'single' ? iso === value : isStart || isEnd;
                    const isToday = iso === today;
                    const extraTitle = dayTitle?.(iso);
                    const cls = [
                      `${cellSize} relative inline-flex items-center justify-center text-sm tabular-nums`,
                      transition,
                      inRange ? 'rounded-none' : isStart && re && re !== rs ? 'rounded-l-md rounded-r-none' : isEnd && re !== rs ? 'rounded-r-md rounded-l-none' : 'rounded-md',
                      focusRing,
                      selected
                        ? 'bg-action-primary text-action-on-primary font-medium hover:bg-action-primary-hover'
                        : inRange
                          ? 'bg-surface-selected-subtle text-fg-brand font-medium hover:bg-surface-neutral-hover'
                          : disabled
                            ? 'text-fg-disabled cursor-not-allowed'
                            : 'text-fg hover:bg-surface-neutral',
                      isToday && !selected ? 'border-2 border-stroke-brand font-medium' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');
                    return (
                      <td
                        key={ci}
                        role="gridcell"
                        aria-selected={selected || inRange || undefined}
                        className={`${cellSize} p-0 text-center`}
                      >
                        <button
                          type="button"
                          data-iso={iso}
                          tabIndex={iso === tabIso ? 0 : -1}
                          disabled={disabled}
                          title={extraTitle}
                          aria-label={`${dayFmt.format(new Date(y, m, day, 12))}${isToday ? ` (${L.today})` : ''}${extraTitle ? `, ${extraTitle}` : ''}`}
                          aria-current={isToday ? 'date' : undefined}
                          aria-pressed={selected}
                          className={cls}
                          onClick={() => {
                            setFocusIso(iso);
                            select(iso);
                          }}
                          onFocus={() => setFocusIso(iso)}
                          onMouseEnter={() => mode === 'range' && setHover(iso)}
                          onMouseLeave={() => mode === 'range' && setHover(null)}
                        >
                          {day}
                          {renderDayExtra && (
                            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0.5 flex justify-center">
                              {renderDayExtra(iso, { selected, disabled, today: isToday })}
                            </span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    };

    return (
      <div ref={rootRef} role="group" aria-label={ariaLabel} className={`relative inline-flex flex-col text-fg ${className}`.trim()}>
        {!hideNav && (
        <div className="absolute left-0 top-0 z-[1]">
          <button type="button" aria-label={L.previousMonth} disabled={prevDisabled} onClick={() => setView(addMonths(view, -1))} className={compact ? navBtnCompact : navBtn}>
            <Chevron dir="left" />
          </button>
        </div>
        )}
        {!hideNav && (
        <div className="absolute right-0 top-0 z-[1]">
          <button type="button" aria-label={L.nextMonth} disabled={nextDisabled} onClick={() => setView(addMonths(view, 1))} className={compact ? navBtnCompact : navBtn}>
            <Chevron dir="right" />
          </button>
        </div>
        )}
        <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">{Array.from({ length: months }, (_, i) => renderMonth(i))}</div>
      </div>
    );
  },
);
Calendar.displayName = 'PasipotiCalendar';
