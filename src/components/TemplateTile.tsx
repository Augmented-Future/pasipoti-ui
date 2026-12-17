import React from 'react';
import { focusRing } from './focusRing';

export interface TemplateTileProps {
  /** Name under the tile. */
  label: string;
  /** Quieter second line: the look ("Plain", "Formal"). */
  sublabel?: string;
  onClick: () => void;
  disabled?: boolean;
  /** What fills the tile: a scaled-down preview, or `BlankMark`. */
  children: React.ReactNode;
  className?: string;
}

/*
 * A "start a new …" tile: 136 x 176, a picture, a name and a quiet second line (the Google Docs template row).
 */
export const TemplateTile: React.FC<TemplateTileProps> = ({ label, sublabel, onClick, disabled, children, className = '' }) => (
  <div className={`w-[136px] ${className}`.trim()}>
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`block h-[176px] w-full overflow-hidden rounded-md border border-stroke bg-surface-raised transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none hover:border-stroke-brand hover:shadow-card disabled:opacity-50 ${focusRing}`}
    >
      {children}
    </button>
    <span className="mt-2 block truncate text-sm font-medium text-fg">{label}</span>
    {sublabel ? <span className="block truncate text-xs text-fg-subtle">{sublabel}</span> : null}
  </div>
);
TemplateTile.displayName = 'PasipotiTemplateTile';

/** The plus for the "blank" tile: navy and yellow bars, in brand colours. Decorative. */
export const BlankMark: React.FC = () => (
  <span className="flex h-full w-full items-center justify-center" aria-hidden="true">
    <svg width="48" height="48" viewBox="0 0 48 48">
      <rect x="19" y="2" width="10" height="17" rx="2" fill="var(--pds-interactive-primary)" />
      <rect x="29" y="19" width="17" height="10" rx="2" fill="var(--pds-interactive-accent)" />
      <rect x="19" y="29" width="10" height="17" rx="2" fill="var(--pds-interactive-primary)" opacity=".55" />
      <rect x="2" y="19" width="17" height="10" rx="2" fill="var(--pds-interactive-accent)" opacity=".65" />
    </svg>
  </span>
);
BlankMark.displayName = 'PasipotiBlankMark';
