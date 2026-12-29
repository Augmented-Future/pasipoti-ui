import React, { useId } from 'react';
import { fieldFocus } from './focusRing';

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value' | 'defaultValue' | 'onChange'> {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Show the current value next to the label. Default true. */
  showValue?: boolean;
  /** Format the shown (and spoken) value: (v) => `${v}%`. */
  formatValue?: (value: number) => string;
  hint?: string;
  /** Hide the visible label (a slider whose meaning is obvious from the screen, e.g. a volume bar). It is still the accessible name. Also hides the value unless `showValue` is set explicitly. */
  hideLabel?: boolean;
  wrapperClassName?: string;
}

/*
 * Slider: a labelled native range (so keyboard, touch and screen readers work for free) with the
 * Pasipoti look: a clearly visible track and a big thumb (24px, 32px on touch) that rings in the
 * brand focus style. On touch the whole 44px high strip can be pressed. The current value is always shown in words/numbers, never left to the thumb position.
 */
export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  (
    { label, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, showValue: showValueProp, hideLabel = false, formatValue, hint, wrapperClassName = '', className = '', id, disabled, ...props },
    ref,
  ) => {
    const auto = useId();
    const inputId = id ?? auto;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const [inner, setInner] = React.useState<number>(defaultValue ?? min);
    const current = value ?? inner;
    const showValue = showValueProp ?? !hideLabel;
    const text = formatValue ? formatValue(current) : String(current);
    const pct = max === min ? 0 : ((current - min) / (max - min)) * 100;

    const thumb =
      '[&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 pointer-coarse:[&::-webkit-slider-thumb]:h-8 pointer-coarse:[&::-webkit-slider-thumb]:w-8 [&::-webkit-slider-thumb]:-mt-2 pointer-coarse:[&::-webkit-slider-thumb]:-mt-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-pill [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface [&::-webkit-slider-thumb]:bg-action-primary [&::-webkit-slider-thumb]:shadow-raised ' +
      '[&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 pointer-coarse:[&::-moz-range-thumb]:h-8 pointer-coarse:[&::-moz-range-thumb]:w-8 [&::-moz-range-thumb]:rounded-pill [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface [&::-moz-range-thumb]:bg-action-primary';
    const track =
      '[&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-pill [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-pill [&::-moz-range-track]:bg-transparent';

    return (
      <div className={`flex w-full flex-col gap-1.5 ${wrapperClassName}`.trim()}>
        <div className={hideLabel && !showValue ? '' : 'flex items-baseline justify-between gap-3'}>
          <label htmlFor={inputId} className={hideLabel ? 'sr-only' : 'min-w-0 break-words text-small font-medium text-fg'}>
            {label}
          </label>
          {showValue && (
            <output htmlFor={inputId} className="shrink-0 text-small tabular-nums text-fg-subtle">
              {text}
            </output>
          )}
        </div>
        <div className="relative flex h-8 items-center pointer-coarse:h-11">
          {/* the visible track + filled part sit behind the transparent native track */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-2 rounded-pill bg-fg-subtle/20" />
          <div aria-hidden="true" className={`pointer-events-none absolute left-0 h-2 rounded-pill ${disabled ? 'bg-fg-disabled' : 'bg-action-primary'}`} style={{ width: `${pct}%` }} />
          {/* ds-exception: the range input is this component's own implementation */}
          <input
            ref={ref}
            id={inputId}
            type="range"
            min={min}
            max={max}
            step={step}
            value={current}
            disabled={disabled}
            aria-describedby={hintId}
            aria-valuetext={text}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (value === undefined) setInner(v);
              onValueChange?.(v);
            }}
            className={`relative z-10 h-8 pointer-coarse:h-11 w-full cursor-pointer appearance-none bg-transparent disabled:cursor-not-allowed rounded-pill ${track} ${thumb} ${fieldFocus.replace('focus:border-stroke-focused ', '')} ${className}`}
            {...props}
          />
        </div>
        {hint && (
          <p id={hintId} className="text-small text-fg-subtle break-words">
            {hint}
          </p>
        )}
      </div>
    );
  },
);
Slider.displayName = 'PasipotiSlider';
