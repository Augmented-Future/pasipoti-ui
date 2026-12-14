import React, { useId } from 'react';

export type ProgressTone = 'brand' | 'success' | 'warning' | 'danger';

export interface ProgressBarProps {
  /** 0 to 100. Omit for an indeterminate bar (we do not know how long it will take). */
  value?: number;
  /** Words: say what is progressing ("Uploading 3 of 5 files"). Always visible unless `hideLabel`. */
  label: string;
  /** Show the percentage next to the label. Default true for determinate bars. */
  showValue?: boolean;
  hideLabel?: boolean;
  tone?: ProgressTone;
  size?: 'md' | 'lg';
  className?: string;
}

const BAR: Record<ProgressTone, string> = {
  brand: 'bg-action-primary',
  success: 'bg-fg-success',
  warning: 'bg-fg-warning',
  danger: 'bg-action-danger',
};

/*
 * ProgressBar: always labelled in words and clearly visible (track is a visible grey, the bar is
 * the full brand colour, 8px tall). Indeterminate bars move, and stand still for reduced motion.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  showValue = true,
  hideLabel = false,
  tone = 'brand',
  size = 'md',
  className = '',
}) => {
  const determinate = typeof value === 'number';
  const pct = determinate ? Math.max(0, Math.min(100, value)) : undefined;
  const labelId = useId();
  return (
    <div className={className}>
      {!hideLabel && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-small">
          <span id={labelId} className="min-w-0 break-words font-medium text-fg">{label}</span>
          {determinate && showValue && <span className="shrink-0 tabular-nums text-fg-subtle">{Math.round(pct!)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={hideLabel ? label : undefined}
        aria-labelledby={hideLabel ? undefined : labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct !== undefined ? Math.round(pct) : undefined}
        aria-valuetext={determinate ? `${Math.round(pct!)}%` : label}
        className={`relative w-full overflow-hidden rounded-pill bg-fg-subtle/20 ${size === 'lg' ? 'h-3' : 'h-2'}`}
      >
        {determinate ? (
          <div className={`h-full rounded-pill transition-[width] duration-300 ease-out motion-reduce:transition-none ${BAR[tone]}`} style={{ width: `${pct}%` }} />
        ) : (
          <div className={`absolute inset-y-0 w-1/3 animate-pulse rounded-pill motion-reduce:animate-none ${BAR[tone]}`} style={{ left: '33%' }} />
        )}
      </div>
    </div>
  );
};
ProgressBar.displayName = 'PasipotiProgressBar';
