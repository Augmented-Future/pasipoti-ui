import * as React from 'react';
import { Calendar, parseISODate, toISODate, todayISO, type CalendarLabels, type DateRange } from './Calendar';
import { fieldFocus, fieldFocusError, fieldFocusWithin, fieldHover, focusRing } from './focusRing';
import { transition } from './motion';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';
import { Popover } from './Popover';

/* ---------- locale-aware text <-> ISO ---------- */

type Part = 'day' | 'month' | 'year';

function patternFor(locale?: string): { order: Part[]; sep: string } {
  try {
    const parts = new Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(
      new Date(2024, 10, 25),
    );
    const order = parts.filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year').map((p) => p.type as Part);
    const sep = parts.find((p) => p.type === 'literal')?.value.trim() || '/';
    if (order.length === 3) return { order, sep };
  } catch {
    /* fall through */
  }
  return { order: ['day', 'month', 'year'], sep: '/' };
}

/** Formats `yyyy-mm-dd` as the locale's numeric date (25/11/2024, 11/25/2024 ...). Returns '' for invalid. */
export function formatDateText(iso: string | undefined, locale?: string): string {
  const d = parseISODate(iso);
  if (!d) return '';
  const { order, sep } = patternFor(locale);
  const val: Record<Part, string> = {
    day: String(d.getDate()).padStart(2, '0'),
    month: String(d.getMonth() + 1).padStart(2, '0'),
    year: String(d.getFullYear()).padStart(4, '0'),
  };
  return order.map((p) => val[p]).join(sep);
}

/** Parses typed text into `yyyy-mm-dd`. Accepts ISO and the locale's numeric order. Returns null when invalid. */
export function parseDateText(text: string, locale?: string): string | null {
  const t = text.trim();
  if (!t) return null;
  const iso = parseISODate(t);
  if (iso) return toISODate(iso);
  const nums = t.split(/\D+/).filter(Boolean);
  if (nums.length !== 3 || !/^[\d\s./\-,]+$/.test(t)) return null;
  let y: number;
  let m: number;
  let d: number;
  if (nums[0].length === 4) {
    [y, m, d] = nums.map(Number);
  } else {
    const { order } = patternFor(locale);
    const v: Record<Part, number> = { day: 0, month: 0, year: 0 };
    order.forEach((p, i) => (v[p] = Number(nums[i])));
    ({ year: y, month: m, day: d } = v);
    if (nums[order.indexOf('year')].length <= 2) y += 2000;
  }
  const out = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return parseISODate(out) ? out : null;
}

/* ---------- shared UI bits ---------- */

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M3 8.5h14M7 2.5v3M13 2.5v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const iconBtn = `h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 inline-flex items-center justify-center rounded-md text-fg-subtle hover:bg-surface-neutral hover:text-fg disabled:text-fg-disabled disabled:hover:bg-transparent disabled:cursor-not-allowed ${focusRing}`;
const linkBtn = `h-8 pointer-coarse:h-11 px-3 rounded-md text-sm font-medium text-fg-brand hover:bg-surface-selected-subtle ${focusRing}`;

const heightFor = { sm: 'h-8 pointer-coarse:h-11', md: 'h-10 pointer-coarse:h-11' } as const;

/** The Input-styled frame: border + focus-within ring around a text field and icon buttons. */
function frameClass(size: 'sm' | 'md', error: boolean, disabled?: boolean) {
  return [
    'flex items-center gap-1 w-full pl-3 pr-1 rounded-md border bg-surface-raised text-fg text-base sm:text-sm ' + transition,
    heightFor[size],
    error
      ? 'border-stroke-danger focus-within:border-stroke-danger focus-within:ring-[3px] focus-within:ring-stroke-danger/25'
      : `border-stroke-input ${fieldHover} ${fieldFocusWithin}`,
    disabled ? 'bg-surface-sunken text-fg-disabled cursor-not-allowed' : '',
  ]
    .filter(Boolean)
    .join(' ');
}
// Re-exported so the constants stay referenced for consumers building matching custom controls.
void fieldFocus;
void fieldFocusError;

const bareInput =
  'min-w-0 flex-1 h-full bg-transparent text-fg text-base sm:text-sm tabular-nums placeholder:text-fg-subtlest focus:outline-none disabled:cursor-not-allowed disabled:text-fg-disabled';

export interface DatePickerLabels extends CalendarLabels {
  /** Trigger button name. Default "Choose date". */
  openCalendar?: string;
  clear?: string;
  todayButton?: string;
  /** Error shown when typed text is not a real date. */
  invalidDate?: string;
  /** Error shown when typed date is outside min / max / disabled. */
  outOfRange?: string;
}

const defaultDateLabels = {
  openCalendar: 'Choose date',
  clear: 'Clear',
  todayButton: 'Today',
  invalidDate: 'Enter a valid date',
  outOfRange: 'This date is not available',
};

interface FieldChrome {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  disabled?: boolean;
  /** `md` = 40px (default), `sm` = 32px. */
  size?: 'sm' | 'md';
  id?: string;
  name?: string;
  /** Class for the outer wrapper (width, margin). Full width unless it sets a width (w-48, max-w-sm). `className` also lands on the wrapper, as before. */
  wrapperClassName?: string;
  className?: string;
  'aria-label'?: string;
}

export interface DatePickerProps extends FieldChrome {
  /** `yyyy-mm-dd`, or '' / undefined for empty. */
  value?: string;
  onChange?: (value: string) => void;
  min?: string;
  max?: string;
  isDateDisabled?: (iso: string) => boolean;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  locale?: string;
  placeholder?: string;
  /** Show the clear button when there is a value. Default true (ignored when `required`). */
  clearable?: boolean;
  labels?: DatePickerLabels;
}

function useDateField(
  value: string | undefined,
  locale: string | undefined,
  inRange: (iso: string) => boolean,
  commit: (iso: string) => void,
  labels: typeof defaultDateLabels,
  outOfRangeMessage?: (iso: string) => string,
) {
  const [text, setText] = React.useState(() => formatDateText(value, locale));
  const [localError, setLocalError] = React.useState<string | undefined>();
  React.useEffect(() => {
    setText(formatDateText(value, locale));
    setLocalError(undefined);
  }, [value, locale]);
  const blur = () => {
    if (!text.trim()) {
      setLocalError(undefined);
      if (value) commit('');
      return;
    }
    const iso = parseDateText(text, locale);
    if (!iso) return setLocalError(labels.invalidDate);
    if (!inRange(iso)) return setLocalError(outOfRangeMessage ? outOfRangeMessage(iso) : labels.outOfRange);
    setLocalError(undefined);
    setText(formatDateText(iso, locale));
    if (iso !== value) commit(iso);
  };
  return { text, setText, localError, setLocalError, blur };
}

export const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      min,
      max,
      isDateDisabled,
      weekStartsOn,
      locale,
      placeholder,
      clearable = true,
      labels,
      label,
      hint,
      error,
      required,
      optional,
      requiredText,
      optionalText,
      disabled,
      size = 'md',
      id,
      name,
      className = '',
      wrapperClassName = '',
      'aria-label': ariaLabel,
    },
    ref,
  ) => {
    const L = { ...defaultDateLabels, ...labels };
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const frameRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
    const [open, setOpen] = React.useState(false);

    const inRange = React.useCallback(
      (iso: string) => {
        if (min && iso < min) return false;
        if (max && iso > max) return false;
        return !isDateDisabled?.(iso);
      },
      [min, max, isDateDisabled],
    );
    const commit = (iso: string) => onChange?.(iso);
    const f = useDateField(value, locale, inRange, commit, L);
    const shownError = error ?? f.localError;
    const descId = shownError || hint ? `${inputId}-desc` : undefined;
    const closeAndFocus = () => {
      setOpen(false);
      inputRef.current?.focus();
    };
    const pattern = React.useMemo(() => {
      const { order, sep } = patternFor(locale);
      return order.map((p) => (p === 'day' ? 'dd' : p === 'month' ? 'mm' : 'yyyy')).join(sep);
    }, [locale]);

    return (
      <div className={fieldWrapperClasses(`${wrapperClassName} ${className}`.trim())}>
        {label && (
          <FieldLabel htmlFor={inputId} required={required} optional={optional && !required} requiredText={requiredText} optionalText={optionalText}>
            {label}
          </FieldLabel>
        )}
        <div ref={frameRef} className={frameClass(size, !!shownError, disabled)}>
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            required={required}
            disabled={disabled}
            value={f.text}
            placeholder={placeholder ?? pattern}
            aria-label={label ? undefined : ariaLabel ?? placeholder ?? 'Date'}
            aria-invalid={shownError ? true : undefined}
            aria-describedby={descId}
            onChange={(e) => {
              f.setText(e.target.value);
              f.setLocalError(undefined);
            }}
            onBlur={f.blur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                f.blur();
              } else if (e.key === 'ArrowDown' && e.altKey) {
                e.preventDefault();
                setOpen(true);
              }
            }}
            className={bareInput}
          />
          {clearable && !required && !disabled && f.text && (
            <button
              type="button"
              aria-label={L.clear}
              onClick={() => {
                f.setText('');
                f.setLocalError(undefined);
                commit('');
                inputRef.current?.focus();
              }}
              className={iconBtn}
            >
              <XIcon />
            </button>
          )}
          <button
            type="button"
            aria-label={L.openCalendar}
            aria-haspopup="dialog"
            aria-expanded={open}
            disabled={disabled}
            onClick={() => setOpen((o) => !o)}
            className={iconBtn}
          >
            <CalendarIcon />
          </button>
        </div>
        {name && <input type="hidden" name={name} value={value ?? ''} />}
        <FieldMessage id={descId} error={shownError} hint={hint} />
        <Popover open={open} onClose={closeAndFocus} anchorRef={frameRef} aria-label={label ?? ariaLabel ?? L.openCalendar}>
          <Calendar
            autoFocus
            value={value}
            onChange={(iso) => {
              commit(iso);
              closeAndFocus();
            }}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            weekStartsOn={weekStartsOn}
            locale={locale}
            labels={L}
          />
          <div className="mt-2 flex items-center justify-between border-t border-stroke pt-2">
            <button
              type="button"
              disabled={!inRange(todayISO())}
              onClick={() => {
                commit(todayISO());
                closeAndFocus();
              }}
              className={`${linkBtn} disabled:text-fg-disabled disabled:hover:bg-transparent`}
            >
              {L.todayButton}
            </button>
            {!required && (
              <button
                type="button"
                onClick={() => {
                  commit('');
                  closeAndFocus();
                }}
                className={linkBtn}
              >
                {L.clear}
              </button>
            )}
          </div>
        </Popover>
      </div>
    );
  },
);
DatePicker.displayName = 'PasipotiDatePicker';

/* ---------- DateRangePicker ---------- */

export interface DateRangePreset {
  label: string;
  range: { start: string; end: string };
}

export interface DateRangePickerProps extends FieldChrome {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  min?: string;
  max?: string;
  isDateDisabled?: (iso: string) => boolean;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  locale?: string;
  /** Optional shortcut list ("Last 7 days") shown beside the calendar. */
  presets?: DateRangePreset[];
  labels?: DatePickerLabels & { start?: string; end?: string; presets?: string; endBeforeStart?: string };
}

export function DateRangePicker({
  value,
  onChange,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  locale,
  presets,
  labels,
  label,
  hint,
  error,
  required,
  optional,
  requiredText,
  optionalText,
  disabled,
  size = 'md',
  id,
  className = '',
  wrapperClassName = '',
  'aria-label': ariaLabel,
}: DateRangePickerProps) {
  const L = { start: 'Start date', end: 'End date', presets: 'Presets', endBeforeStart: 'End date is before start date', ...defaultDateLabels, ...labels };
  const autoId = React.useId();
  const baseId = id ?? autoId;
  const frameRef = React.useRef<HTMLDivElement>(null);
  const startRef = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<DateRange | null>(null);

  const inRange = React.useCallback(
    (iso: string) => {
      if (min && iso < min) return false;
      if (max && iso > max) return false;
      return !isDateDisabled?.(iso);
    },
    [min, max, isDateDisabled],
  );
  const current = value ?? {};
  const startField = useDateField(current.start, locale, inRange, (iso) => onChange?.({ start: iso || undefined, end: current.end }), L);
  const endField = useDateField(
    current.end,
    locale,
    (iso) => inRange(iso) && (!current.start || iso >= current.start),
    (iso) => onChange?.({ start: current.start, end: iso || undefined }),
    L,
    (iso) => (current.start && iso < current.start ? L.endBeforeStart : L.outOfRange),
  );
  const shownError = error ?? startField.localError ?? endField.localError;
  const descId = shownError || hint ? `${baseId}-desc` : undefined;

  const close = () => {
    setOpen(false);
    setDraft(null);
    startRef.current?.focus();
  };

  return (
    <div role="group" aria-labelledby={label ? `${baseId}-label` : undefined} aria-label={label ? undefined : ariaLabel ?? 'Date range'} className={fieldWrapperClasses(`${wrapperClassName} ${className}`.trim())}>
      {label && (
        <FieldLabel id={`${baseId}-label`} htmlFor={`${baseId}-start`} required={required} optional={optional && !required} requiredText={requiredText} optionalText={optionalText}>
          {label}
        </FieldLabel>
      )}
      <div ref={frameRef} className={frameClass(size, !!shownError, disabled)}>
        {(
          [
            ['start', startField, startRef, L.start],
            ['end', endField, undefined, L.end],
          ] as const
        ).map(([k, fld, r, aria], i) => (
          <React.Fragment key={k}>
            {i === 1 && (
              <span aria-hidden="true" className="text-fg-subtle">
                –
              </span>
            )}
            <input
              ref={r}
              id={`${baseId}-${k}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              disabled={disabled}
              value={fld.text}
              placeholder={aria}
              aria-label={aria}
              aria-invalid={shownError ? true : undefined}
              aria-describedby={descId}
              onChange={(e) => {
                fld.setText(e.target.value);
                fld.setLocalError(undefined);
              }}
              onBlur={fld.blur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  fld.blur();
                }
              }}
              className={`${bareInput} w-0`}
            />
          </React.Fragment>
        ))}
        <button
          type="button"
          aria-label={L.openCalendar}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => setOpen((o) => !o)}
          className={iconBtn}
        >
          <CalendarIcon />
        </button>
      </div>
      <FieldMessage id={descId} error={shownError} hint={hint} />
      <Popover open={open} onClose={close} anchorRef={frameRef} aria-label={label ?? ariaLabel ?? L.openCalendar} className="max-w-none!">
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          {presets && presets.length > 0 && (
            <ul aria-label={L.presets} className="flex shrink-0 flex-col gap-1 border-b border-stroke pb-3 sm:w-36 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3">
              {presets.map((p) => (
                <li key={p.label}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange?.({ start: p.range.start, end: p.range.end });
                      close();
                    }}
                    className={`h-9 pointer-coarse:h-11 w-full rounded-md px-2 text-left text-sm text-fg hover:bg-surface-neutral ${transition} ${focusRing}`}
                  >
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Calendar
            autoFocus
            mode="range"
            months={2}
            range={draft ?? current}
            onRangeChange={(r) => {
              if (r.end) {
                onChange?.(r);
                close();
              } else {
                setDraft(r);
              }
            }}
            defaultMonth={current.start}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            weekStartsOn={weekStartsOn}
            locale={locale}
            labels={L}
          />
        </div>
        {!required && (
          <div className="mt-2 flex justify-end border-t border-stroke pt-2">
            <button
              type="button"
              onClick={() => {
                onChange?.({});
                close();
              }}
              className={linkBtn}
            >
              {L.clear}
            </button>
          </div>
        )}
      </Popover>
    </div>
  );
}
DateRangePicker.displayName = 'PasipotiDateRangePicker';

