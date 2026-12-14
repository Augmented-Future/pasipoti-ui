import React, { useEffect, useId, useImperativeHandle, useRef } from 'react';
import { focusRing } from './focusRing';
import { ErrorIcon } from './FormField';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: React.ReactNode;
  description?: string;
  error?: string;
  /** Mixed state (e.g. "select all" with some rows chosen). Visual + DOM property only. */
  indeterminate?: boolean;
  /** No label row padding or 40px minimum height: for table cells and dense toolbars. Needs `aria-label`. */
  bare?: boolean;
  className?: string;
  /**
   * Accent colour of the checked box, any CSS colour value the caller owns (a calendar's colour: `#0f766e`,
   * `rgb(...)`, `hsl(...)`, `var(--x)`). Set through a CSS variable, so no colour class is generated. The tick
   * switches between white and dark navy to stay readable on it; for a colour the kit cannot read (a `var()`, a
   * name) the tick is white with a dark outline so it shows on any fill.
   */
  color?: string;
}

/** Luminance 0..1 of #rgb / #rrggbb / rgb() / hsl(), or null when the value is not one of those. */
function luminanceOf(value: string): number | null {
  const v = value.trim().toLowerCase();
  let rgb: number[] | null = null;
  let m = /^#([0-9a-f]{3})$/.exec(v);
  if (m) rgb = m[1].split('').map((c) => parseInt(c + c, 16));
  m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(v);
  if (m) rgb = [0, 2, 4].map((i) => parseInt(m![1].slice(i, i + 2), 16));
  m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(v);
  if (m) rgb = [Number(m[1]), Number(m[2]), Number(m[3])];
  m = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/.exec(v);
  if (m) {
    const h = Number(m[1]) % 360;
    const sat = Number(m[2]) / 100;
    const l = Number(m[3]) / 100;
    const a = sat * Math.min(l, 1 - l);
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    rgb = [f(0), f(8), f(4)];
  }
  if (!rgb) return null;
  const lin = rgb.map((c) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

/*
 * The tick draws itself (stroke-dashoffset, 150ms, ease-out): a short pen stroke, the way a
 * person ticks a box on paper. It answers the tap and says "this was recorded". Unchecking
 * hides it at once, nobody waits to un-tick. Reduced motion: it simply appears.
 * `pathLength=1` makes the dash maths independent of the path's real length.
 */
const tick =
  'transition-[stroke-dashoffset] duration-150 ease-out motion-reduce:transition-none [stroke-dasharray:1] [stroke-dashoffset:1]';

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, indeterminate = false, bare = false, className = '', id, disabled, color, style, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const descId = description ? `${inputId}-desc` : undefined;
    const errId = error ? `${inputId}-err` : undefined;
    const inner = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inner.current as HTMLInputElement);
    useEffect(() => {
      if (inner.current) inner.current.indeterminate = indeterminate;
    }, [indeterminate]);

    // 20px box (24px on touch). Radius 6px (rounded-sm) sits concentric with nothing inside it, so no inner shape is rounded.
    const box = [
      'peer h-5 w-5 pointer-coarse:h-6 pointer-coarse:w-6 shrink-0 appearance-none rounded-sm border bg-surface-raised transition-colors duration-150 ease-out motion-reduce:transition-none',
      'hover:border-fg-subtle active:bg-surface-neutral',
      color
        ? 'checked:bg-(--cb-color) checked:border-(--cb-color) checked:hover:brightness-95 checked:active:brightness-90 indeterminate:bg-(--cb-color) indeterminate:border-(--cb-color)'
        : 'checked:bg-action-primary checked:border-action-primary checked:hover:bg-action-primary-hover checked:active:bg-action-primary-press indeterminate:bg-action-primary indeterminate:border-action-primary',
      error ? 'border-stroke-danger hover:border-stroke-danger' : 'border-stroke-input',
      'disabled:bg-surface-sunken disabled:border-stroke disabled:hover:border-stroke disabled:checked:bg-surface-neutral disabled:checked:border-stroke disabled:cursor-not-allowed',
      focusRing,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Tick colour on a caller colour: dark on light fills, white on dark ones; unreadable values get the outlined white tick.
    const lum = color ? luminanceOf(color) : null;
    const tickTone = !color ? 'text-action-on-primary' : lum === null || lum < 0.25 ? 'text-action-on-primary' : 'text-fg';
    const outlined = !!color && lum === null;

    return (
      <div className="flex min-w-0 flex-col gap-1">
        <label
          htmlFor={inputId}
          className={`${
            bare
              ? // 24px control with a 44px hit area on touch that takes no layout space.
                'inline-flex pointer-coarse:-m-2.5 pointer-coarse:p-2.5'
              : 'flex min-w-0 items-start gap-3 min-h-10 pointer-coarse:min-h-12 py-2.5'
          } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <span className="relative mt-0 flex h-5 w-5 pointer-coarse:h-6 pointer-coarse:w-6 shrink-0">
            <input
              ref={inner}
              id={inputId}
              type="checkbox"
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              aria-describedby={[descId, errId].filter(Boolean).join(' ') || undefined}
              aria-checked={indeterminate ? 'mixed' : undefined}
              className={box}
              style={color ? ({ ...style, '--cb-color': color } as React.CSSProperties) : style}
              data-accent={color ? '' : undefined}
              {...props}
            />
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              focusable="false"
              className={`pointer-events-none absolute inset-0 h-full w-full ${tickTone} peer-checked:[&_path]:[stroke-dashoffset:0] peer-checked:[&_path]:delay-75 motion-reduce:peer-checked:[&_path]:delay-0 peer-indeterminate:opacity-0 peer-disabled:text-fg-disabled`}
              data-testid="checkbox-tick"
            >
              {outlined && (
                <path pathLength={1} d="M5 10.5l3.2 3.2L15 7" stroke="var(--color-fg)" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className={tick} />
              )}
              <path pathLength={1} d="M5 10.5l3.2 3.2L15 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={tick} />
            </svg>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              focusable="false"
              className={`pointer-events-none absolute inset-0 h-full w-full ${tickTone} opacity-0 transition-opacity duration-150 ease-out motion-reduce:transition-none peer-indeterminate:opacity-100 peer-disabled:text-fg-disabled`}
            >
              <path d="M5.5 10h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          {(label || description) && (
            <span className="flex min-w-0 flex-col gap-0.5">
              {label && (
                <span className={`break-words text-sm font-medium leading-5 pointer-coarse:leading-6 ${disabled ? 'text-fg-disabled' : 'text-fg'}`}>{label}</span>
              )}
              {description && (
                <span id={descId} className={`break-words text-sm leading-5 ${disabled ? 'text-fg-disabled' : 'text-fg-subtle'}`}>
                  {description}
                </span>
              )}
            </span>
          )}
        </label>
        {error && (
          <p id={errId} role="alert" className="flex items-start gap-1 text-sm text-fg-danger">
            <ErrorIcon />
            <span className="min-w-0 break-words">{error}</span>
          </p>
        )}
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';
