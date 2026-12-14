import * as React from 'react';
import { fieldFocus, fieldFocusError, focusRing } from './focusRing';
import { FieldLabel, FieldMessage } from './FormField';
import { ColorInput } from './ColorInput';

export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export interface ColorSwatch {
  /** Any CSS colour (`#1f6feb`, `var(--pds-...)`, `rgb(...)`). Compared case-insensitively. */
  value: string;
  /** Colour name for screen readers and the tooltip ("Navy"). */
  label: string;
}

export interface ColorSwatchPickerProps {
  swatches: ColorSwatch[];
  /** Selected colour; matched against `swatches[].value`. */
  value?: string;
  onChange?: (value: string) => void;
  /** Visible group label. Without it pass `aria-label`. */
  label?: string;
  'aria-label'?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  disabled?: boolean;
  /** Adds a `#RRGGBB` text field. onChange only fires with a valid hex. */
  allowCustom?: boolean;
  customLabel?: string;
  /**
   * Adds a free colour field under the swatches (hex text + the browser's picker + a preview, see ColorInput), so a
   * colour outside the list can be chosen. Replaces the plain `allowCustom` hex field when both are set.
   */
  custom?: boolean;
  /** With `custom`: also accept transparency (#rrggbbaa, rgba()). */
  customAlpha?: boolean;
  invalidHexText?: string;
  /** Text appended to a swatch name when selected, for screen readers. Default "selected". */
  selectedText?: string;
  className?: string;
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const same = (a?: string, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

export function ColorSwatchPicker({
  swatches,
  value,
  onChange,
  label,
  'aria-label': ariaLabel,
  hint,
  error,
  required,
  optional,
  requiredText,
  optionalText,
  disabled,
  allowCustom,
  customLabel = 'Custom colour (hex)',
  custom,
  customAlpha,
  invalidHexText = 'Use the format #RRGGBB',
  selectedText = 'selected',
  className = '',
}: ColorSwatchPickerProps) {
  const uid = React.useId();
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIdx = swatches.findIndex((s) => same(s.value, value));
  const [focusIdx, setFocusIdx] = React.useState(0);
  const tabIdx = selectedIdx >= 0 ? selectedIdx : Math.min(focusIdx, Math.max(0, swatches.length - 1));

  const [draft, setDraft] = React.useState(value ?? '');
  React.useEffect(() => setDraft(value ?? ''), [value]);
  const draftInvalid = draft !== '' && !HEX_COLOR.test(draft);
  const hexErrId = `${uid}-hex-err`;
  const descId = error || hint ? `${uid}-desc` : undefined;

  const move = (i: number) => {
    const n = swatches.length;
    const next = ((i % n) + n) % n;
    setFocusIdx(next);
    refs.current[next]?.focus();
    onChange?.(swatches[next].value);
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const keys: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: swatches.length - 1 };
    if (e.key in keys) {
      e.preventDefault();
      move(keys[e.key]);
    }
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`.trim()}>
      {label && (
        <FieldLabel id={`${uid}-label`} required={required} optional={optional && !required} requiredText={requiredText} optionalText={optionalText}>
          {label}
        </FieldLabel>
      )}
      <div
        role="radiogroup"
        aria-labelledby={label ? `${uid}-label` : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={descId}
        className="flex flex-wrap -mx-2"
      >
        {swatches.map((s, i) => {
          const selected = i === selectedIdx;
          return (
            <button
              key={`${s.value}-${i}`}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={selected ? `${s.label}, ${selectedText}` : s.label}
              title={s.label}
              disabled={disabled}
              tabIndex={i === tabIdx ? 0 : -1}
              onClick={() => {
                setFocusIdx(i);
                onChange?.(s.value);
              }}
              onKeyDown={(e) => onKeyDown(e, i)}
              // 8px padding around a 24px swatch = 40px hit area; 10px on touch = 44px.
              className={`group inline-flex items-center justify-center rounded-md p-2 pointer-coarse:p-2.5 disabled:opacity-50 disabled:cursor-not-allowed ${focusRing}`}
            >
              <span
                style={{ backgroundColor: s.value }}
                className={`flex h-6 w-6 pointer-coarse:h-7 pointer-coarse:w-7 items-center justify-center rounded-sm border border-stroke-bold text-fg-inverse mix-blend-normal ${
                  selected ? 'ring-[3px] ring-stroke-brand ring-offset-2 ring-offset-surface' : 'group-hover:ring-2 group-hover:ring-stroke-bold'
                }`}
              >
                {selected && (
                  <span className="mix-blend-difference">
                    <Check />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {custom && (
        <ColorInput
          label={customLabel}
          value={value ?? ''}
          alpha={customAlpha}
          disabled={disabled}
          invalidText={invalidHexText}
          wrapperClassName="mt-1 max-w-xs"
          onChange={(v) => onChange?.(v)}
        />
      )}
      {allowCustom && !custom && (
        <div className="mt-1 flex flex-col gap-1">
          <label htmlFor={`${uid}-hex`} className="text-sm font-medium text-fg-subtle">
            {customLabel}
          </label>
          <input
            id={`${uid}-hex`}
            type="text"
            value={draft}
            disabled={disabled}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            placeholder="#RRGGBB"
            aria-invalid={draftInvalid ? true : undefined}
            aria-describedby={draftInvalid ? hexErrId : undefined}
            onChange={(e) => {
              const v = e.target.value.trim();
              setDraft(v);
              if (HEX_COLOR.test(v)) onChange?.(v);
            }}
            className={`h-10 pointer-coarse:h-11 w-36 px-3 rounded-md border bg-surface-raised font-mono text-base sm:text-sm text-fg placeholder:text-fg-subtlest disabled:bg-surface-sunken disabled:text-fg-disabled disabled:cursor-not-allowed ${
              draftInvalid ? `border-stroke-danger ${fieldFocusError}` : `border-stroke-input ${fieldFocus}`
            }`}
          />
          {draftInvalid && <FieldMessage id={hexErrId} error={invalidHexText} />}
        </div>
      )}
      <FieldMessage id={descId} error={error} hint={hint} />
    </div>
  );
}
ColorSwatchPicker.displayName = 'PasipotiColorSwatchPicker';
