import React from 'react';

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /**
   * `sm` (default): 12px everywhere, unchanged.
   * `md`: 14px on phones (below `md`), 12px from tablet up. Use it where the badge is the status a
   * person must read on a phone (fee paid or due, enrolment state).
   */
  size?: BadgeSize;
  className?: string;
  children?: React.ReactNode;
}

/*
 * text-xs (12px) is the floor for a read-only label (it is never the only way to learn something:
 * badges always carry words). min-w-0 + max-w-full + break-words let a long Kinyarwanda label wrap
 * instead of overflowing a 360px screen. Full pill radius; 10px side padding keeps text clear of the curve.
 */
const baseClasses = 'inline-flex max-w-full min-w-0 items-center gap-1 rounded-pill border px-2.5 py-0.5 font-medium tabular-nums break-words';

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-xs leading-4',
  md: 'text-sm leading-5 md:text-xs md:leading-4',
};

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-surface-neutral text-fg-subtle border-stroke',
  brand: 'bg-surface-selected-subtle text-fg-brand border-stroke-brand',
  success: 'bg-surface-success-subtle text-fg-success border-transparent',
  warning: 'bg-surface-warning-subtle text-fg-warning border-transparent',
  danger: 'bg-surface-danger-subtle text-fg-danger border-transparent',
  info: 'bg-surface-info-subtle text-fg-info border-transparent',
  accent: 'bg-surface-accent text-fg-on-accent border-transparent',
};

export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', size = 'sm', className = '', children, ...props }) => {
  const classes = [baseClasses, sizeClasses[size], toneClasses[tone], className].filter(Boolean).join(' ');

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
};

Badge.displayName = 'Badge';
