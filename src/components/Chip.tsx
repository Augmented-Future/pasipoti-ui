import React from 'react';
import { Check, X } from '../icons/icons';
import { focusRing } from './focusRing';

export type ChipTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
export type ChipSize = 'sm' | 'md';

export interface ChipProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'onClick'> {
  tone?: ChipTone;
  size?: ChipSize;
  /** Selected state (filter chips). Renders the filled brand look and `aria-pressed` when clickable. */
  selected?: boolean;
  /** Makes the label a button. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Shows the remove button. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Default "Remove <label>". */
  removeLabel?: string;
  disabled?: boolean;
  /** Leading icon. */
  icon?: React.ReactNode;
  /** A number shown after the label ("Unread 12"). Tabular figures, never clipped. */
  count?: number;
  className?: string;
  children?: React.ReactNode;
}

const toneClasses: Record<ChipTone, string> = {
  neutral: 'bg-surface-neutral text-fg border-stroke',
  brand: 'bg-surface-selected-subtle text-fg-brand border-stroke-brand',
  success: 'bg-surface-success-subtle text-fg-success border-transparent',
  warning: 'bg-surface-warning-subtle text-fg-warning border-transparent',
  danger: 'bg-surface-danger-subtle text-fg-danger border-stroke-danger',
};

const selectedClasses = 'bg-surface-brand text-fg-inverse border-transparent';

const sizeClasses: Record<ChipSize, string> = {
  // sm grows to 32px and 14px text on touch screens: nothing a finger or an eye must read stays tiny.
  sm: 'h-6 pointer-coarse:h-8 text-xs pointer-coarse:text-sm gap-1 pl-2',
  md: 'h-8 text-sm gap-1.5 pl-3',
};

/** Pill chip: tag, filter, recipient. Optionally clickable and removable. */
export const Chip = React.forwardRef<HTMLSpanElement, ChipProps>(
  (
    {
      tone = 'neutral',
      size = 'md',
      selected,
      onClick,
      onRemove,
      removeLabel,
      disabled,
      icon,
      count,
      className = '',
      children,
      ...rest
    },
    ref,
  ) => {
    const removable = !!onRemove;
    const classes = [
      // min-w-0 + truncate on the label: a 60-character Kinyarwanda tag shortens with an ellipsis (full text in the tooltip), it never pushes the row wider.
      'relative inline-flex min-w-0 max-w-full items-center rounded-pill border font-medium align-middle',
      sizeClasses[size],
      removable ? 'pr-0.5' : size === 'sm' ? 'pr-2' : 'pr-3',
      selected ? selectedClasses : toneClasses[tone],
      disabled ? 'opacity-50 cursor-not-allowed' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const content = (
      <>
        {icon ? (
          <span className="shrink-0" aria-hidden="true">
            {icon}
          </span>
        ) : selected && onClick ? (
          // A tick, so "selected" is never colour alone.
          <Check width={14} height={14} className="shrink-0" aria-hidden="true" />
        ) : null}
        <span className="min-w-0 truncate" title={typeof children === 'string' ? children : undefined}>
          {children}
        </span>
        {count !== undefined && (
          <span className="shrink-0 rounded-pill bg-current/15 px-1.5 text-xs font-medium tabular-nums">{count}</span>
        )}
      </>
    );

    const textName = typeof children === 'string' || typeof children === 'number' ? ` ${children}` : '';

    return (
      <span ref={ref} data-tone={tone} data-selected={selected || undefined} className={classes} {...rest}>
        {onClick ? (
          <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-pressed={selected === undefined ? undefined : selected}
            // The ::after stretches the tap area over the whole chip and to 44px tall on touch.
            className={`inline-flex min-w-0 items-center gap-[inherit] rounded-pill after:absolute after:inset-0 ${size === 'md' ? 'after:-inset-y-1.5' : 'pointer-coarse:after:-inset-y-1'} after:content-[''] ${focusRing}`}
          >
            {content}
          </button>
        ) : (
          <span className="inline-flex min-w-0 items-center gap-[inherit]">{content}</span>
        )}
        {removable && (
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            aria-label={removeLabel ?? `Remove${textName}`}
            // 20px visible, 44px tap area on touch. The hover wash is the chip's own text colour, so it shows on every tone.
            className={`relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-pill transition-colors duration-150 ease-out hover:bg-current/15 active:bg-current/25 motion-reduce:transition-none disabled:cursor-not-allowed disabled:hover:bg-transparent after:absolute after:-inset-1 pointer-coarse:after:-inset-3 after:content-[''] ${focusRing}`}
          >
            <X width={12} height={12} aria-hidden="true" />
          </button>
        )}
      </span>
    );
  },
);

Chip.displayName = 'Chip';
