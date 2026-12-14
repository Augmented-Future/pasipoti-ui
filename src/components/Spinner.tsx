import * as React from 'react';

export type SpinnerSize = 'sm' | 'md' | 'lg';
/**
 * `brand` (default): navy arc on a mid-grey track, clear on white, grey and yellow surfaces.
 * `inverse`: white arc on a translucent white track, for navy / danger / dark surfaces.
 * `current`: takes the surrounding text colour (inside a coloured button).
 */
export type SpinnerTone = 'brand' | 'inverse' | 'current';

export interface SpinnerProps {
  size?: SpinnerSize;
  /** Visible words next to the spinner: say WHAT is loading ("Loading your courses"). */
  label?: string;
  tone?: SpinnerTone;
  className?: string;
}

const SIZE_CLASSES: Record<SpinnerSize, string> = {
  sm: 'h-5 w-5 border-[2.5px]',
  md: 'h-7 w-7 border-[3px]',
  lg: 'h-10 w-10 border-4',
};

/* The track is a solid mid-grey (not a faded tint) so the whole ring is visible, not just the arc. */
const TONE_CLASSES: Record<SpinnerTone, string> = {
  brand: 'border-stroke-bold border-t-action-primary',
  inverse: 'border-fg-inverse/40 border-t-fg-inverse',
  current: 'border-current/30 border-t-current',
};

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', label, tone = 'brand', className = '' }) => {
  const ring = (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 animate-spin motion-reduce:animate-none rounded-full ${TONE_CLASSES[tone]} ${SIZE_CLASSES[size]}`}
    />
  );
  return (
    <span role="status" aria-label={label ?? 'Loading'} className={`inline-flex items-center gap-3 ${className}`.trim()}>
      {ring}
      {label && <span className={`text-small font-medium ${tone === 'brand' ? 'text-fg' : ''}`}>{label}</span>}
    </span>
  );
};

Spinner.displayName = 'PasipotiSpinner';
