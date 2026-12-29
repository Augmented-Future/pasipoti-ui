import React, { useId, useState } from 'react';
import { focusRing } from './focusRing';

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
  'aria-label'?: string;
  /** Id(s) of an element elsewhere that names the switch. Used instead of the built-in label. */
  'aria-labelledby'?: string;
  /** Id(s) of elements elsewhere that describe the switch. Joined with the built-in description. */
  'aria-describedby'?: string;
}

/*
 * A switch with a soft, physical thumb: it stretches a little under a finger or click (like a real
 * slider catching on the track), slides 150ms ease-out, and carries a tick when on, so "on" is
 * never colour alone. 48x28 on touch (44px hit area), 36x20 with a pointer.
 */
export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      label,
      description,
      disabled,
      id,
      name,
      className = '',
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
    },
    ref,
  ) => {
    const autoId = useId();
    const switchId = id ?? autoId;
    const labelId = label ? `${switchId}-label` : undefined;
    const descId = description ? `${switchId}-desc` : undefined;
    const [inner, setInner] = useState(defaultChecked);
    const on = checked !== undefined ? checked : inner;
    const labelledBy = ariaLabelledBy ?? labelId;
    const describedBy = [ariaDescribedBy, descId].filter(Boolean).join(' ') || undefined;

    const toggle = () => {
      if (disabled) return;
      if (checked === undefined) setInner(!on);
      onCheckedChange?.(!on);
    };

    const track = disabled
      ? on
        ? 'bg-icon-disabled border-transparent'
        : 'bg-surface-sunken border-stroke'
      : on
        ? 'bg-action-primary hover:bg-action-primary-hover active:bg-action-primary-press border-transparent'
        : 'bg-surface-neutral hover:bg-surface-neutral-hover active:bg-surface-neutral-press border-stroke-input';

    const thumbColour = disabled ? 'bg-surface-raised' : on ? 'bg-surface-raised' : 'bg-fg-subtle';
    // Pressed: the thumb is 3px wider; when on, shift left by the same 3px so its right edge stays put.
    const thumbPos = on
      ? 'translate-x-4 group-active:translate-x-[13px] pointer-coarse:translate-x-6 pointer-coarse:group-active:translate-x-5'
      : 'translate-x-0.5';

    return (
      <div className={`flex ${label || description ? 'min-w-0' : 'shrink-0'} items-start gap-3 min-h-11 pointer-coarse:min-h-12 ${className}`.trim()}>
        <button
          ref={ref}
          id={switchId}
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby={labelledBy}
          aria-label={labelledBy ? undefined : ariaLabel}
          aria-describedby={describedBy}
          disabled={disabled}
          onClick={toggle}
          className={[
            'group relative my-3 pointer-coarse:my-2.5 inline-flex h-5 w-9 pointer-coarse:h-7 pointer-coarse:w-12 shrink-0 items-center rounded-pill border',
            'transition-colors duration-150 ease-out motion-reduce:transition-none disabled:cursor-not-allowed',
            // Hit area: 44px tall on touch without taking layout space.
            "pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0 pointer-coarse:after:content-['']",
            track,
            focusRing,
          ].join(' ')}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none flex h-4 w-4 group-active:w-[1.188rem] pointer-coarse:h-5 pointer-coarse:w-5 pointer-coarse:group-active:w-6 items-center justify-center rounded-pill shadow-card transition-[transform,width] duration-150 ease-out motion-reduce:transition-none ${thumbColour} ${thumbPos}`}
          >
            <svg
              viewBox="0 0 12 12"
              fill="none"
              focusable="false"
              className={`h-2.5 w-2.5 pointer-coarse:h-3 pointer-coarse:w-3 transition-opacity duration-150 ease-out motion-reduce:transition-none ${
                on ? (disabled ? 'text-fg-disabled opacity-100' : 'text-action-primary opacity-100') : 'opacity-0'
              }`}
            >
              <path d="M2.5 6.4l2.4 2.4L9.5 3.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
        {name && <input type="hidden" name={name} value={on ? 'on' : ''} />}
        {(label || description) && (
          <span className="flex min-w-0 flex-col gap-0.5">
            {label && (
              <label
                id={labelId}
                htmlFor={switchId}
                className={`break-words pt-3 pointer-coarse:pt-2.5 ${description ? '' : 'pb-3 pointer-coarse:pb-2.5'} text-sm font-medium leading-5 pointer-coarse:leading-7 ${disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg cursor-pointer'}`}
              >
                {label}
              </label>
            )}
            {description && (
              <span id={descId} className={`break-words pb-3 pointer-coarse:pb-2.5 text-sm leading-5 ${disabled ? 'text-fg-disabled' : 'text-fg-subtle'}`}>
                {description}
              </span>
            )}
          </span>
        )}
      </div>
    );
  },
);

Switch.displayName = 'Switch';
