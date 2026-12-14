import * as React from 'react';
import { createPortal } from 'react-dom';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';
import { fieldFocus, fieldFocusError } from './focusRing';
import { fieldTransition } from './focusRing';

export type TimeFormat = '12h' | '24h';

const pad = (n: number) => String(n).padStart(2, '0');

/** "HH:mm" -> minutes since midnight, or null. */
export function timeToMinutes(v: string | undefined | null): number | null {
  const m = v ? /^(\d{1,2}):(\d{2})$/.exec(v) : null;
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  return h > 23 || mm > 59 ? null : h * 60 + mm;
}

export function minutesToTime(total: number): string {
  const t = ((total % 1440) + 1440) % 1440;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}

export interface Meridiem {
  am: string;
  pm: string;
}

/** Formats "HH:mm" for display: 24h "09:30" or 12h "9:30 AM". */
export function formatTimeText(v: string | undefined, format: TimeFormat, meridiem: Meridiem = { am: 'AM', pm: 'PM' }): string {
  const total = timeToMinutes(v);
  if (total === null) return '';
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (format === '24h') return `${pad(h)}:${pad(m)}`;
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${h < 12 ? meridiem.am : meridiem.pm}`;
}

/**
 * Forgiving parser: "9", "930", "9:30", "9.30", "9:30pm", "930p", "21:30", "9 pm" -> "HH:mm" or null.
 * A bare 1-7 in 12h mode is read as afternoon ("3" = 15:00), the usual meeting-time guess.
 */
export function parseTimeText(raw: string, format: TimeFormat = '24h', meridiem: Meridiem = { am: 'AM', pm: 'PM' }): string | null {
  const s = raw.trim().toLowerCase().replace(/\s+/g, '');
  if (!s) return null;
  const am = meridiem.am.toLowerCase();
  const pm = meridiem.pm.toLowerCase();
  let rest = s;
  let mer: 'a' | 'p' | undefined;
  for (const [word, k] of [
    [am, 'a'],
    [pm, 'p'],
    ['am', 'a'],
    ['pm', 'p'],
    ['a', 'a'],
    ['p', 'p'],
  ] as const) {
    if (rest.endsWith(word) && rest.length > word.length) {
      mer = k;
      rest = rest.slice(0, -word.length);
      break;
    }
  }
  const m = /^(\d{1,2})(?:[:.h]?(\d{2}))?$/.exec(rest);
  if (!m) return null;
  let h = Number(m[1]);
  const min = m[2] === undefined ? 0 : Number(m[2]);
  if (min > 59) return null;
  if (mer) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (mer === 'p' ? 12 : 0);
  } else if (h > 23) {
    return null;
  } else if (format === '12h' && h >= 1 && h <= 7 && /^\d{1,2}$/.test(rest)) {
    h += 12;
  }
  return `${pad(h)}:${pad(min)}`;
}

export interface TimePickerLabels {
  /** Name of the dropdown list. Default "Times". */
  list?: string;
  /** Error for text that is not a time. */
  invalidTime?: string;
  /** Error for a time outside min / max. */
  outOfRange?: string;
  /** Duration text for `after` mode. Default "30 min" / "1 hr" / "1.5 hrs". */
  duration?: (minutes: number) => string;
}

const defaultDuration = (mins: number) => {
  if (mins < 60) return `${mins} min`;
  const h = Math.round((mins / 60) * 100) / 100;
  return h === 1 ? '1 hr' : `${h} hrs`;
};

export interface TimePickerProps {
  /** 24-hour "HH:mm", or '' / undefined for empty. */
  value?: string;
  onChange?: (value: string) => void;
  /** Display and typing format. Value stays "HH:mm". Default 24h. */
  format?: TimeFormat;
  /** Minutes between rows in the dropdown. Typing is always to the minute. Default 30. */
  step?: number;
  /** Earliest / latest allowed time "HH:mm". */
  min?: string;
  max?: string;
  /** End-field mode: list only times after this "HH:mm", each with its duration. */
  after?: string;
  meridiem?: Meridiem;
  labels?: TimePickerLabels;
  placeholder?: string;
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

const baseClasses =
  'w-full px-3 rounded-md bg-surface-raised text-fg text-base sm:text-sm tabular-nums border placeholder:text-fg-subtlest disabled:bg-surface-sunken disabled:text-fg-disabled disabled:cursor-not-allowed ' + fieldTransition;
const heightFor = { sm: 'h-8 pointer-coarse:h-11', md: 'h-10 pointer-coarse:h-11' } as const;

export const TimePicker = React.forwardRef<HTMLInputElement, TimePickerProps>(
  (
    {
      value,
      onChange,
      format = '24h',
      step = 30,
      min,
      max,
      after,
      meridiem: meridiemProp,
      labels,
      placeholder,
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
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const listId = `${inputId}-list`;
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
    const listRef = React.useRef<HTMLUListElement>(null);
    const L = { list: 'Times', invalidTime: 'Enter a valid time', outOfRange: 'This time is not available', duration: defaultDuration, ...labels };
    const am = meridiemProp?.am ?? 'AM';
    const pm = meridiemProp?.pm ?? 'PM';
    const meridiem = React.useMemo(() => ({ am, pm }), [am, pm]);
    const show = React.useCallback((v: string | undefined) => formatTimeText(v, format, meridiem), [format, meridiem]);

    const [open, setOpen] = React.useState(false);
    const [text, setText] = React.useState(() => show(value));
    const [active, setActive] = React.useState(0);
    const [localError, setLocalError] = React.useState<string | undefined>();
    const [rect, setRect] = React.useState<{ left: number; top: number; width: number } | null>(null);

    React.useEffect(() => {
      setText(show(value));
      setLocalError(undefined);
    }, [value, show]);

    const minM = timeToMinutes(min);
    const maxM = timeToMinutes(max);
    const afterM = timeToMinutes(after);
    const inBounds = React.useCallback(
      (t: number) => (minM === null || t >= minM) && (maxM === null || t <= maxM) && (afterM === null || t > afterM),
      [minM, maxM, afterM],
    );

    const options = React.useMemo(() => {
      const out: { value: string; label: string; hint?: string }[] = [];
      const s = Math.max(1, Math.floor(step));
      const from = afterM !== null ? afterM + s : 0;
      for (let t = from; t < 1440; t += s) {
        if (!inBounds(t)) continue;
        out.push({
          value: minutesToTime(t),
          label: show(minutesToTime(t)),
          hint: afterM !== null ? L.duration(t - afterM) : undefined,
        });
      }
      return out;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step, afterM, inBounds, show, labels?.duration]);

    const place = React.useCallback(() => {
      const r = inputRef.current?.getBoundingClientRect();
      if (r) setRect({ left: r.left, top: r.bottom + 4, width: Math.max(r.width, 144) });
    }, []);

    React.useLayoutEffect(() => {
      if (!open) return;
      place();
      window.addEventListener('resize', place);
      window.addEventListener('scroll', place, true);
      return () => {
        window.removeEventListener('resize', place);
        window.removeEventListener('scroll', place, true);
      };
    }, [open, place]);

    // Open on the current value (or the next row after it), never at midnight.
    React.useEffect(() => {
      if (!open) return;
      const cur = timeToMinutes(value) ?? 0;
      let idx = options.findIndex((o) => (timeToMinutes(o.value) ?? 0) >= cur);
      if (idx < 0) idx = Math.max(0, options.length - 1);
      setActive(idx);
    }, [open, options, value]);

    React.useEffect(() => {
      if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView?.({ block: 'nearest' });
    }, [active, open, rect]);

    const commitText = (): boolean => {
      if (!text.trim()) {
        setLocalError(undefined);
        if (value) onChange?.('');
        return true;
      }
      const parsed = parseTimeText(text, format, meridiem);
      if (!parsed) {
        setLocalError(L.invalidTime);
        return false;
      }
      const t = timeToMinutes(parsed) as number;
      if (!inBounds(t)) {
        setLocalError(L.outOfRange);
        return false;
      }
      setLocalError(undefined);
      setText(show(parsed));
      if (parsed !== value) onChange?.(parsed);
      return true;
    };

    const pick = (v: string) => {
      onChange?.(v);
      setText(show(v));
      setLocalError(undefined);
      setOpen(false);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowUp':
          e.preventDefault();
          if (!open) return setOpen(true);
          setActive((i) => Math.min(options.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1))));
          break;
        case 'PageDown':
        case 'PageUp':
          if (open) {
            e.preventDefault();
            setActive((i) => Math.min(options.length - 1, Math.max(0, i + (e.key === 'PageDown' ? 8 : -8))));
          }
          break;
        case 'Home':
        case 'End':
          if (open && e.ctrlKey) {
            e.preventDefault();
            setActive(e.key === 'Home' ? 0 : options.length - 1);
          }
          break;
        case 'Enter': {
          e.preventDefault();
          const typed = text.trim() && text !== show(value);
          if (typed) {
            if (commitText()) setOpen(false);
          } else if (open && options[active]) pick(options[active].value);
          else setOpen(false);
          break;
        }
        case 'Escape':
          if (open) {
            e.stopPropagation();
            setText(show(value));
            setOpen(false);
          }
          break;
        case 'Tab':
          commitText();
          setOpen(false);
          break;
      }
    };

    const shownError = error ?? localError;
    const descId = shownError || hint ? `${inputId}-desc` : undefined;
    const inputClasses = [baseClasses, heightFor[size], shownError ? `border-stroke-danger ${fieldFocusError}` : `border-stroke-input ${fieldFocus}`]
      .join(' ');

    return (
      <div className={fieldWrapperClasses(`${wrapperClassName} ${className}`.trim())}>
        {label && (
          <FieldLabel htmlFor={inputId} required={required} optional={optional && !required} requiredText={requiredText} optionalText={optionalText}>
            {label}
          </FieldLabel>
        )}
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="numeric"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={open && options[active] ? `${inputId}-opt-${active}` : undefined}
          aria-label={label ? undefined : ariaLabel ?? placeholder ?? 'Time'}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={descId}
          autoComplete="off"
          required={required}
          disabled={disabled}
          placeholder={placeholder ?? (format === '24h' ? 'HH:mm' : 'h:mm AM')}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setLocalError(undefined);
            setOpen(true);
          }}
          onFocus={(e) => {
            e.currentTarget.select();
            setOpen(true);
          }}
          onBlur={() => {
            commitText();
            setOpen(false);
          }}
          onKeyDown={onKeyDown}
          className={inputClasses}
        />
        {name && <input type="hidden" name={name} value={value ?? ''} />}
        <FieldMessage id={descId} error={shownError} hint={hint} />
        {open &&
          rect &&
          typeof document !== 'undefined' &&
          createPortal(
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label={L.list}
              style={{ position: 'fixed', left: rect.left, top: rect.top, minWidth: rect.width }}
              className="z-50 max-h-64 overflow-y-auto rounded-lg border border-stroke bg-surface-overlay py-1 shadow-overlay"
            >
              {options.map((o, i) => (
                <li
                  key={o.value}
                  id={`${inputId}-opt-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={o.value === value}
                  // mousedown keeps focus in the input so blur does not close the list first.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(o.value);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex min-h-9 pointer-coarse:min-h-11 cursor-pointer items-center justify-between gap-4 px-3 text-sm tabular-nums ${
                    o.value === value ? 'bg-surface-selected-subtle text-fg-brand font-medium' : i === active ? 'bg-surface-neutral text-fg' : 'text-fg'
                  }`}
                >
                  <span>{o.label}</span>
                  {o.hint && <span className="text-sm font-normal text-fg-subtle">{o.hint}</span>}
                </li>
              ))}
              {options.length === 0 && <li role="presentation" className="px-3 py-2 text-sm text-fg-subtle">{L.outOfRange}</li>}
            </ul>,
            document.body,
          )}
      </div>
    );
  },
);
TimePicker.displayName = 'PasipotiTimePicker';
