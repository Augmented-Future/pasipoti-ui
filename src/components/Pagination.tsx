import * as React from 'react';
import { fieldFocus, fieldHover, fieldTransition, focusRing } from './focusRing';
import { transition } from './motion';

export interface PaginationProps {
  /** 1-based current page. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Sibling pages shown around the current page. */
  siblings?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
  /** Summary text, e.g. "Showing 1–10 of 42". Render nothing when omitted. */
  summary?: React.ReactNode;
  previousLabel?: string;
  nextLabel?: string;
  pageSizeLabel?: string;
  /** Text for a page button's accessible name. Default `Page ${page}`. */
  pageAriaLabel?: (page: number) => string;
  /** Visible "Page x of y" on phones, where the numbered buttons collapse. */
  pageOfLabel?: (page: number, count: number) => string;
  'aria-label'?: string;
  className?: string;
}

export function pageRange(page: number, count: number, siblings = 1): Array<number | 'ellipsis-start' | 'ellipsis-end'> {
  const total = siblings * 2 + 5;
  if (count <= total) return Array.from({ length: count }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, count - 1);
  const out: Array<number | 'ellipsis-start' | 'ellipsis-end'> = [1];
  if (left > 2) out.push('ellipsis-start');
  for (let p = left; p <= right; p++) out.push(p);
  if (right < count - 1) out.push('ellipsis-end');
  out.push(count);
  return out;
}

const btn = `inline-flex h-10 min-w-10 pointer-coarse:h-11 pointer-coarse:min-w-11 items-center justify-center rounded-md px-3 text-sm font-medium tabular-nums ${transition} active:translate-y-px disabled:text-fg-disabled disabled:cursor-not-allowed disabled:active:translate-y-0 ${focusRing}`;

const Chev = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <path d={dir === 'left' ? 'M12 5l-5 5 5 5' : 'M8 5l5 5-5 5'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageCount,
  onPageChange,
  siblings = 1,
  pageSize,
  pageSizeOptions,
  onPageSizeChange,
  summary,
  previousLabel = 'Previous',
  nextLabel = 'Next',
  pageSizeLabel = 'Rows per page',
  pageAriaLabel = (p) => `Page ${p}`,
  pageOfLabel = (p, n) => `Page ${p} of ${n}`,
  'aria-label': ariaLabel = 'Pagination',
  className = '',
}) => {
  const selectId = React.useId();
  return (
    <div className={['flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className].filter(Boolean).join(' ')}>
      <div className="text-small text-fg-subtle tabular-nums">{summary}</div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:justify-end">
        {pageSizeOptions && pageSize !== undefined && (
          <div className="flex items-center gap-2">
            <label htmlFor={selectId} className="text-small text-fg-subtle">
              {pageSizeLabel}
            </label>
            <select
              id={selectId}
              value={pageSize}
              onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
              className={`h-10 pointer-coarse:h-11 rounded-md border border-stroke-input bg-surface-raised px-2 text-base sm:text-sm tabular-nums text-fg ${fieldHover} ${fieldFocus} ${fieldTransition}`}
            >
              {pageSizeOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        )}
        <nav aria-label={ariaLabel}>
          <ul className="flex w-full items-center gap-1 sm:w-auto">
            <li>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className={`${btn} gap-1 pl-2 text-fg hover:bg-surface-neutral`}
              >
                <Chev dir="left" />
                {previousLabel}
              </button>
            </li>
            <li aria-live="polite" className="flex-1 text-center text-small font-medium text-fg tabular-nums sm:hidden">
              {pageOfLabel(page, pageCount)}
            </li>
            {pageRange(page, pageCount, siblings).map((p) =>
              typeof p === 'number' ? (
                <li key={p} className="hidden sm:block">
                  <button
                    type="button"
                    aria-label={pageAriaLabel(p)}
                    aria-current={p === page ? 'page' : undefined}
                    onClick={() => onPageChange(p)}
                    className={`${btn} ${
                      p === page
                        ? 'bg-action-primary text-action-on-primary'
                        : 'text-fg hover:bg-surface-neutral'
                    }`}
                  >
                    {p}
                  </button>
                </li>
              ) : (
                <li key={p} aria-hidden="true" className="hidden px-1 text-fg-subtle sm:block">
                  …
                </li>
              ),
            )}
            <li>
              <button
                type="button"
                disabled={page >= pageCount}
                onClick={() => onPageChange(page + 1)}
                className={`${btn} gap-1 pr-2 text-fg hover:bg-surface-neutral`}
              >
                {nextLabel}
                <Chev dir="right" />
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
};
Pagination.displayName = 'PasipotiPagination';
