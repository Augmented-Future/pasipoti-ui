import React from 'react';
import { focusRing } from './focusRing';

export interface ThumbnailCardProps {
  /** The picture on top: a ThumbnailCard `PagePreview`, an image, anything that fills the width. */
  preview: React.ReactNode;
  /** The file's name. One line; long names are cut with an ellipsis. */
  title: string;
  /** Small line under the name: an icon and a date. Sits beside `action`. */
  meta?: React.ReactNode;
  /** Trailing control, usually a kebab DropdownMenu trigger. A separate control, so it never opens the card. */
  action?: React.ReactNode;
  /** Opens the thing. The picture and the name are one button. */
  onOpen: () => void;
  /** Accessible name of the open button. Defaults to `Open <title>`. */
  openLabel?: string;
  className?: string;
}

/*
 * A file card for a grid of recent documents: picture, name, a small meta line and a trailing menu.
 * The picture + name are ONE button (44px+ tall); the menu beside the meta line is its own control.
 */
export const ThumbnailCard: React.FC<ThumbnailCardProps> = ({ preview, title, meta, action, onOpen, openLabel, className = '' }) => (
  <div
    className={`group relative overflow-hidden rounded-md border border-stroke bg-surface-raised transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none hover:border-stroke-brand hover:shadow-card ${className}`.trim()}
  >
    <button
      type="button"
      onClick={onOpen}
      aria-label={openLabel ?? `Open ${title}`}
      className={`block w-full text-left ${focusRing}`}
    >
      {preview}
      <span className="block border-t border-stroke px-3 pt-2 pb-1">
        <span className="block truncate text-sm font-medium text-fg">{title}</span>
      </span>
    </button>
    {meta || action ? (
      <div className="flex items-center gap-1.5 pl-3 pr-1 pb-1 -mt-0.5">
        <span className="flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap text-xs text-fg-subtle">{meta}</span>
        {action}
      </div>
    ) : null}
  </div>
);
ThumbnailCard.displayName = 'PasipotiThumbnailCard';
