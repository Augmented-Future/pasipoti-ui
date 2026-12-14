import * as React from 'react';
import { fieldFocus, fieldFocusError, fieldHover, fieldTransition, focusRing } from './focusRing';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const HEX_ALPHA = /^#(?:[0-9a-f]{4}|[0-9a-f]{8})$/i;
const RGBA = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*(?:[,/]\s*(\d*\.?\d+%?)\s*)?\)$/i;

/**
 * Checks a typed colour and returns it cleaned up (trimmed, `#` added when missing), or `null` when it is not valid.
 * Always valid: `#rgb`, `#rrggbb`. With `alpha`: also `#rgba`, `#rrggbbaa` and `rgb()/rgba()`.
 */
export function parseColor(input: string, alpha = false): string | null {
  let v = input.trim();
  if (!v) return null;
  if (/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) || (alpha && /^(?:[0-9a-f]{4}|[0-9a-f]{8})$/i.test(v))) v = `#${v}`;
  if (HEX.test(v)) return v.toLowerCase();
  if (!alpha) return null;
  if (HEX_ALPHA.test(v)) return v.toLowerCase();
  const m = RGBA.exec(v);
  if (m) {
    const [r, g, b] = [m[1], m[2], m[3]].map(Number);
    if (r > 255 || g > 255 || b > 255) return null;
    if (m[4] !== undefined) {
      const a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      if (Number.isNaN(a) || a < 0 || a > 1) return null;
    }
    return v.replace(/\s+/g, ' ');
  }
  return null;
}

/** The `#rrggbb` part of a colour, for the native picker (which cannot hold alpha). */
function toPickerHex(color: string): string {
  const c = parseColor(color, true);
  if (!c) return '#000000';
  if (c.startsWith('#')) {
    const h = c.slice(1);
    if (h.length === 3 || h.length === 4) return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`;
    return `#${h.slice(0, 6)}`;
  }
  const m = RGBA.exec(c)!;
  return `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;
}

/** Keeps the alpha of the old value when the picker (which only knows rgb) chooses a new rgb. */
function withAlphaOf(previous: string, pickedHex: string): string {
  const p = parseColor(previous, true);
  if (!p) return pickedHex;
  if (p.startsWith('#') && (p.length === 5 || p.length === 9)) {
    const a = p.length === 5 ? p[4] + p[4] : p.slice(7, 9);
    return `${pickedHex}${a}`;
  }
  const m = RGBA.exec(p);
  if (m && m[4] !== undefined) {
    const n = parseInt(pickedHex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${m[4]})`;
  }
  return pickedHex;
}

export interface ColorInputProps {
  /** Controlled value (`#1f6feb`, or with `alpha` also `#1f6febcc` / `rgba(31, 111, 235, 0.8)`). */
  value?: string;
  defaultValue?: string;
  /** Called with a VALID colour only. Fires when typing makes a valid colour, and when the picker is closed (every move of the picker while dragging if `live`). */
  onChange?: (value: string) => void;
  /** Visible label. Without it pass `aria-label`. */
  label?: string;
  'aria-label'?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  /** Also accept `#rrggbbaa` and `rgba()`. The native picker keeps the existing transparency. */
  alpha?: boolean;
  /** Fire `onChange` continuously while the picker is dragged (a preview that follows the thumb). Default: only when the pick is finished. */
  live?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  /** Name of the colour-picker button for screen readers. Default "Pick a colour". */
  pickerLabel?: string;
  /** Shown when the typed text is not a colour. */
  invalidText?: string;
  /** Name of the swatch preview for screen readers. `{value}` is replaced. Default "Colour preview: {value}". */
  previewLabel?: string;
  className?: string;
  wrapperClassName?: string;
}

/*
 * Free colour: a swatch that shows the real colour (over a checker so transparency is visible), the
 * browser's colour picker, and a text field for the exact code. Typing and picking stay in step.
 */
export const ColorInput = React.forwardRef<HTMLInputElement, ColorInputProps>(
  (
    {
      value,
      defaultValue = '#193059',
      onChange,
      label,
      'aria-label': ariaLabel,
      hint,
      error,
      required,
      optional,
      requiredText,
      optionalText,
      alpha = false,
      live = false,
      disabled,
      id,
      name,
      pickerLabel = 'Pick a colour',
      invalidText,
      previewLabel = 'Colour preview: {value}',
      className = '',
      wrapperClassName = '',
    },
    ref,
  ) => {
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const [inner, setInner] = React.useState(defaultValue);
    const current = value ?? inner;
    const [draft, setDraft] = React.useState(current);
    const [typing, setTyping] = React.useState(false);
    React.useEffect(() => {
      if (!typing) setDraft(current);
    }, [current, typing]);

    const pickerRef = React.useRef<HTMLInputElement>(null);
    const currentRef = React.useRef(current);
    currentRef.current = current;
    const onChangeRef = React.useRef(onChange);
    onChangeRef.current = onChange;

    const commit = React.useCallback(
      (v: string) => {
        if (value === undefined) setInner(v);
        onChangeRef.current?.(v);
      },
      [value],
    );

    const parsed = parseColor(draft, alpha);
    const invalid = draft.trim() !== '' && parsed === null;
    const message =
      invalidText ?? (alpha ? 'Use a colour like #1f6feb, #1f6febcc or rgba(31, 111, 235, 0.8)' : 'Use a colour like #1f6feb');
    const shownError = error ?? (invalid ? message : undefined);
    const descId = shownError || hint ? `${inputId}-desc` : undefined;

    // React's onChange on a colour input fires while dragging. Without `live` we wait for the native `change` (picker closed).
    React.useEffect(() => {
      const el = pickerRef.current;
      if (!el || live) return undefined;
      const done = () => commit(withAlphaOf(currentRef.current, el.value.toLowerCase()));
      el.addEventListener('change', done);
      return () => el.removeEventListener('change', done);
    }, [live, commit]);

    const swatchColor = parsed ?? (error ? undefined : current);

    return (
      <div className={fieldWrapperClasses(wrapperClassName)}>
        {label && (
          <FieldLabel htmlFor={inputId} required={required} optional={optional && !required} requiredText={requiredText} optionalText={optionalText}>
            {label}
          </FieldLabel>
        )}
        <div className="flex items-center gap-2">
          {/* The preview sits on a checker made from two neutral tints, so a see-through colour is visible as see-through. */}
          <span
            role="img"
            aria-label={previewLabel.replace('{value}', parsed ?? current)}
            className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-stroke-input bg-surface-neutral pointer-coarse:h-12 pointer-coarse:w-12"
          >
            <span className="absolute inset-0" style={{ backgroundColor: swatchColor }} />
          </span>
          <label
            className={`relative inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-stroke-input bg-surface-raised text-fg-brand pointer-coarse:h-12 pointer-coarse:w-12 ${fieldHover} ${fieldTransition} focus-within:ring-2 focus-within:ring-stroke-focused focus-within:ring-offset-2 focus-within:ring-offset-surface ${
              disabled ? 'cursor-not-allowed opacity-60' : ''
            }`}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3a9 9 0 100 18c1.1 0 1.5-.8 1.2-1.6-.4-1 .2-2.4 1.6-2.4H17a4 4 0 004-4c0-5-4-10-9-10z" />
              <circle cx="7.5" cy="11" r="1" />
              <circle cx="11" cy="7" r="1" />
              <circle cx="16" cy="8" r="1" />
            </svg>
            <input
              ref={pickerRef}
              type="color"
              aria-label={pickerLabel}
              disabled={disabled}
              value={toPickerHex(parsed ?? current)}
              onChange={(e) => {
                const next = withAlphaOf(currentRef.current, e.target.value.toLowerCase());
                setTyping(false);
                setDraft(next);
                if (live) commit(next);
                else if (value === undefined) setInner(next);
              }}
              className={`absolute inset-0 h-full w-full cursor-pointer opacity-0 ${focusRing}`}
            />
          </label>
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="text"
            value={draft}
            disabled={disabled}
            required={required}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            maxLength={alpha ? 32 : 7}
            placeholder={alpha ? '#rrggbbaa' : '#rrggbb'}
            aria-label={label ? undefined : ariaLabel}
            aria-invalid={shownError ? true : undefined}
            aria-describedby={descId}
            onFocus={() => setTyping(true)}
            onChange={(e) => {
              const v = e.target.value;
              setDraft(v);
              const ok = parseColor(v, alpha);
              if (ok) commit(ok);
            }}
            onBlur={() => {
              // A valid colour is tidied (hash added, lower case). Invalid text stays so nothing typed is lost; the error says why.
              const ok = parseColor(draft, alpha);
              if (ok) {
                setTyping(false);
                setDraft(ok);
              }
            }}
            className={`h-10 min-w-0 flex-1 rounded-md border bg-surface-raised px-3 font-mono text-sm text-fg placeholder:text-fg-subtlest pointer-coarse:h-12 pointer-coarse:text-base disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-fg-disabled ${fieldTransition} ${
              shownError ? `border-stroke-danger ${fieldFocusError}` : `border-stroke-input ${fieldHover} ${fieldFocus}`
            } ${className}`.trim()}
          />
        </div>
        <FieldMessage id={descId} error={shownError} hint={hint} />
      </div>
    );
  },
);
ColorInput.displayName = 'PasipotiColorInput';
