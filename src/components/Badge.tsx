import React from 'react';

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  className?: string;
  children?: React.ReactNode;
}

/*
 * text-xs (12px) is the floor for a read-only label (it is never the only way to learn something:
 * badges always carry words). min-w-0 + max-w-full + break-words let a long Kinyarwanda label wrap
 * instead of overflowing a 360px screen. Full pill radius; 10px side padding keeps text clear of the curve.
 */
const baseClasses = 'inline-flex max-w-full min-w-0 items-center gap-1 rounded-pill border px-2.5 py-0.5 text-xs leading-4 font-medium tabular-nums break-words';

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-surface-neutral text-fg-subtle border-stroke',
  brand: 'bg-surface-selected-subtle text-fg-brand border-stroke-brand',
  success: 'bg-surface-success-subtle text-fg-success border-transparent',
  warning: 'bg-surface-warning-subtle text-fg-warning border-transparent',
  danger: 'bg-surface-danger-subtle text-fg-danger border-transparent',
  info: 'bg-surface-info-subtle text-fg-info border-transparent',
  accent: 'bg-surface-accent text-fg-on-accent border-transparent',
};

export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', className = '', children, ...props }) => {
  const classes = [baseClasses, toneClasses[tone], className].filter(Boolean).join(' ');

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
};

Badge.displayName = 'Badge';
