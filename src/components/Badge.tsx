import * as React from 'react';

export type BadgeVariant = 'default' | 'brand' | 'success' | 'warning' | 'danger' | 'neutral';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-surface-selected-subtle text-fg-brand border-stroke-brand',
  brand:   'bg-surface-brand-subtle text-fg-brand border-stroke-brand',
  success: 'bg-surface-success-subtle text-fg-success border-stroke',
  warning: 'bg-surface-warning-subtle text-fg-warning border-stroke',
  danger:  'bg-surface-danger-subtle text-fg-danger border-stroke-danger',
  neutral: 'bg-surface-neutral text-fg-subtle border-stroke',
};

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', className = '', children, ...props }) => (
  <span
    className={`inline-flex items-center rounded-pill px-2.5 py-1 text-xs font-medium border ${BADGE_CLASSES[variant]} ${className}`}
    {...props}
  >
    {children}
  </span>
);
