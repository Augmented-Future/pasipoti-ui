import React from 'react';

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  className?: string;
  children?: React.ReactNode;
}

const baseClasses = 'inline-flex items-center gap-1 rounded-pill border px-2 py-0.5 text-2xs font-medium';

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
