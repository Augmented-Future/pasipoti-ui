import React from 'react';

export interface PagePreviewProps {
  /** Printed small at the top of a document preview. */
  title?: string;
  /** `document` = a title and lines of text; `sheet` = a grid. */
  kind?: 'document' | 'sheet';
  className?: string;
}

const LINE_WIDTHS = [90, 100, 82, 96, 60, 100, 88, 70];

/*
 * A small sheet of paper standing in for a file's first page: the real page is not downloaded just to draw a list.
 * Decorative (aria-hidden): the card around it carries the file's name. Use it as the `preview` of a ThumbnailCard.
 */
export const PagePreview: React.FC<PagePreviewProps> = ({ title, kind = 'document', className = '' }) => (
  <span aria-hidden="true" className={`block h-40 overflow-hidden bg-surface-sunken px-5 pt-4 ${className}`.trim()}>
    <span className="block h-full bg-surface-raised shadow-card px-3 pt-3">
      {kind === 'sheet' ? (
        <span className="grid grid-cols-4 gap-px bg-stroke">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="h-3 bg-surface-raised" />
          ))}
        </span>
      ) : (
        <>
          {title ? <span className="block truncate text-[9px] font-semibold text-fg">{title}</span> : null}
          {LINE_WIDTHS.map((w, i) => (
            <span key={i} className={`mt-1.5 block h-[3px] rounded-pill bg-stroke ${i === 4 ? 'mb-2' : ''}`} style={{ width: `${w}%` }} />
          ))}
        </>
      )}
    </span>
  </span>
);
PagePreview.displayName = 'PasipotiPagePreview';
