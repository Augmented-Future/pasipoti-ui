import * as React from 'react';
import { focusRing } from './focusRing';

export interface SegmentedOption<V extends string | number = string> {
  value: V;
  label?: React.ReactNode;
  icon?: React.ReactNode;
  /** Required for icon-only options. */
  'aria-label'?: string;
  disabled?: boolean;
  /** A number beside the label (items in this view). Shown as a small pill and spoken after the label: "Open, 3". 0 is shown. */
  count?: number | string;
}

export interface SegmentedControlProps<V extends string | number = string> {
  options: SegmentedOption<V>[];
  value?: V;
  defaultValue?: V;
  onChange?: (value: V) => void;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  disabled?: boolean;
  /** Accessible name of the group (required). */
  'aria-label': string;
  className?: string;
}

/** Single-select segmented control (radiogroup). Arrow keys move and select. */
export function SegmentedControl<V extends string | number = string>({
  options, value, defaultValue, onChange, size = 'md', fullWidth, disabled, className = '', ...rest
}: SegmentedControlProps<V>) {
  const [inner, setInner] = React.useState<V | undefined>(defaultValue);
  const current = value !== undefined ? value : inner;
  const refs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const canUse = (o: SegmentedOption<V>) => !disabled && !o.disabled;
  const selIdx = options.findIndex((o) => o.value === current);
  const tabIdx = selIdx >= 0 && canUse(options[selIdx]) ? selIdx : options.findIndex(canUse);

  const choose = (i: number) => {
    const o = options[i];
    if (!o || !canUse(o)) return;
    if (value === undefined) setInner(o.value);
    onChange?.(o.value);
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const enabled = options.map((o, idx) => (canUse(o) ? idx : -1)).filter((x) => x >= 0);
    if (!enabled.length) return;
    const pos = enabled.indexOf(i);
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = enabled[(pos + 1) % enabled.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (e.key === 'Home') next = enabled[0];
    else if (e.key === 'End') next = enabled[enabled.length - 1];
    if (next < 0) return;
    e.preventDefault();
    choose(next);
    refs.current[next]?.focus();
  };

  // Outer rounded-md (10px) minus p-1 (4px) = inner rounded-sm (6px): concentric. On touch the segments reach 44px.
  const h = size === 'sm' ? 'min-h-9 pointer-coarse:min-h-13' : 'min-h-10 pointer-coarse:min-h-13';
  return (
    <div
      role="radiogroup"
      aria-label={rest['aria-label']}
      aria-disabled={disabled || undefined}
      className={`${fullWidth ? 'flex w-full' : 'inline-flex'} ${h} max-w-full items-stretch gap-1 rounded-md border border-stroke bg-surface-sunken p-1 ${className}`}
    >
      {options.map((o, i) => {
        const selected = i === selIdx;
        const iconOnly = !o.label && !!o.icon;
        return (
          <button
            key={String(o.value)}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={o['aria-label'] ?? (o.count !== undefined && typeof o.label === 'string' ? `${o.label}, ${o.count}` : undefined)}
            disabled={!canUse(o)}
            tabIndex={i === tabIdx ? 0 : -1}
            onClick={() => choose(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            title={typeof o.label === 'string' ? o.label : o['aria-label']}
            className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-sm text-center text-sm font-medium leading-tight transition-colors duration-150 motion-reduce:transition-none active:translate-y-px disabled:cursor-not-allowed disabled:text-fg-disabled ${focusRing} ${fullWidth ? 'flex-1' : ''} ${
              iconOnly ? (size === 'sm' ? 'w-8 pointer-coarse:w-11' : 'w-9 pointer-coarse:w-11') : size === 'sm' ? 'px-2.5 py-1' : 'px-3.5 py-1.5'
            } ${selected ? 'bg-surface-raised text-fg-brand shadow-card ring-1 ring-inset ring-stroke-brand' : 'text-fg-subtle hover:bg-surface-neutral hover:text-fg'}`}
          >
            {o.icon && <span aria-hidden="true" className="inline-flex h-4 w-4 items-center justify-center">{o.icon}</span>}
            {o.label != null && <span className="min-w-0 break-words">{o.label}</span>}
            {o.count !== undefined && (
              <>
                <span
                  aria-hidden={typeof o.label === 'string' || o['aria-label'] ? 'true' : undefined}
                  data-segment-count=""
                  className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-pill px-1.5 text-sm font-medium leading-5 tabular-nums ${
                    selected ? 'bg-surface-selected-subtle text-fg-brand' : 'bg-surface-neutral text-fg-subtle'
                  }`}
                >
                  {o.count}
                </span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
SegmentedControl.displayName = 'PasipotiSegmentedControl';
