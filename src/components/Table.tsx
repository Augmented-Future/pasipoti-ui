import * as React from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ChevronsUpDown } from '../icons/icons';
import { Checkbox } from './Checkbox';
import { EmptyState } from './EmptyState';
import type { EmptyStateProps } from './EmptyState';
import { Skeleton } from './Skeleton';
import { Spinner } from './Spinner';
import { focusRing } from './focusRing';
import { transition } from './motion';

export type SortDirection = 'asc' | 'desc';
export interface TableSort {
  key: string;
  direction: SortDirection;
}

export type TableBreakpoint = 'sm' | 'md' | 'lg';

export interface TableColumn<T> {
  key: string;
  header: React.ReactNode;
  /** Cell renderer. Defaults to row[key]. */
  cell?: (row: T, index: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
  /** Any CSS width, e.g. 120 or '20%'. */
  width?: number | string;
  sortable?: boolean;
  /** Hide this column below a breakpoint (sm 640, md 768, lg 1024). Keep the key column visible. */
  hideBelow?: TableBreakpoint;
  /** One line with an ellipsis (the full text goes in the title). Default: long text wraps. */
  truncate?: boolean;
  /** Label shown beside the value in the stacked card layout. Defaults to `header` when it is a string. */
  mobileLabel?: string;
  /** Leave this column out when printing (action buttons, menus, checkboxes). */
  printHidden?: boolean;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  /** Accessible table name. */
  caption?: string;
  sort?: TableSort | null;
  onSortChange?: (sort: TableSort) => void;
  loading?: boolean;
  loadingRows?: number;
  /** Words shown while loading, say WHAT is loading: "Loading your students". */
  loadingLabel?: string;
  empty?: EmptyStateProps;
  selectable?: boolean;
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  selectAllLabel?: string;
  selectRowLabel?: (row: T, index: number) => string;
  onRowClick?: (row: T, index: number) => void;
  density?: 'md' | 'sm';
  stickyHeader?: boolean;
  /** Max height of the scroll area (needed for stickyHeader to bite). */
  maxHeight?: number | string;
  /**
   * What a 360px phone gets. `scroll` (default): horizontal scroll, first column pinned, with a
   * visible hint. `cards`: below 640px every row becomes a stacked card (label: value).
   */
  mobileLayout?: 'scroll' | 'cards';
  /** Pin the first data column while scrolling sideways (scroll layout). Default true. */
  stickyFirstColumn?: boolean;
  /** Hint shown on phones when columns are cut off. */
  scrollHint?: string;
  /**
   * Expandable detail rows: return the content shown under a row. Each row gets a toggle button
   * (aria-expanded, aria-controls) in its own first column; Enter and Space work as on any button.
   */
  renderExpanded?: (row: T, index: number) => React.ReactNode;
  /** Keys of the open rows. Omit it and the table keeps its own open/closed state. */
  expandedKeys?: string[];
  onToggleExpand?: (key: string, expanded: boolean, row: T) => void;
  /** Accessible names of the toggle. Defaults "Show details" / "Hide details". */
  expandLabel?: (row: T, index: number) => string;
  collapseLabel?: (row: T, index: number) => string;
  /** Header text for the toggle column, spoken only. Default "Details". */
  expandColumnLabel?: string;
  /** A totals row at the bottom, by column key (numbers align right and use tabular figures). */
  footer?: Record<string, React.ReactNode>;
  className?: string;
}

const alignCls = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;
const hideCls: Record<TableBreakpoint, string> = { sm: 'max-sm:hidden', md: 'max-md:hidden', lg: 'max-lg:hidden' };
/*
 * In cards mode a phone (below sm) shows EVERY column as a label/value line in the card, including the ones
 * `hideBelow` hides in the table layout. Between sm and the column's breakpoint the table is back and the
 * column is hidden as usual. `sm` columns are never hidden in cards: the table layout starts at sm.
 */
const hideCardsCls: Record<TableBreakpoint, string> = { sm: '', md: 'sm:max-md:hidden', lg: 'sm:max-lg:hidden' };

export function Table<T>({
  columns,
  rows,
  rowKey,
  caption,
  sort,
  onSortChange,
  loading = false,
  loadingRows = 5,
  loadingLabel = 'Loading',
  empty,
  selectable = false,
  selectedKeys = [],
  onSelectionChange,
  selectAllLabel = 'Select all rows',
  selectRowLabel = (_r, i) => `Select row ${i + 1}`,
  onRowClick,
  density = 'md',
  stickyHeader = false,
  maxHeight,
  mobileLayout = 'scroll',
  stickyFirstColumn = true,
  scrollHint = 'Swipe sideways to see more columns',
  renderExpanded,
  expandedKeys,
  onToggleExpand,
  expandLabel = () => 'Show details',
  collapseLabel = () => 'Hide details',
  expandColumnLabel = 'Details',
  footer,
  className = '',
}: TableProps<T>): React.ReactElement {
  const cards = mobileLayout === 'cards';
  const rowH = density === 'sm' ? 'h-9 pointer-coarse:h-11' : 'h-12 pointer-coarse:h-14';
  const keys = rows.map(rowKey);
  const selectedCount = keys.filter((k) => selectedKeys.includes(k)).length;
  const allSelected = keys.length > 0 && selectedCount === keys.length;
  const expandable = !!renderExpanded;
  const colCount = columns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0);
  const leadCols = (selectable ? 1 : 0) + (expandable ? 1 : 0);
  const baseId = React.useId();
  const [innerOpen, setInnerOpen] = React.useState<string[]>([]);
  const openKeys = expandedKeys ?? innerOpen;
  const toggleExpand = (k: string, row: T) => {
    const willOpen = !openKeys.includes(k);
    if (expandedKeys === undefined) setInnerOpen(willOpen ? [...innerOpen, k] : innerOpen.filter((x) => x !== k));
    onToggleExpand?.(k, willOpen, row);
  };

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = React.useState(false);
  const [atEnd, setAtEnd] = React.useState(false);
  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const check = () => {
      setOverflowing(el.scrollWidth > el.clientWidth + 1);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
    };
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : undefined;
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', check);
      ro?.disconnect();
    };
  }, [rows.length, columns.length]);

  const toggleAll = () => onSelectionChange?.(allSelected ? selectedKeys.filter((k) => !keys.includes(k)) : Array.from(new Set([...selectedKeys, ...keys])));
  const toggleRow = (k: string) =>
    onSelectionChange?.(selectedKeys.includes(k) ? selectedKeys.filter((x) => x !== k) : [...selectedKeys, k]);

  const nextSort = (key: string): TableSort => ({
    key,
    direction: sort?.key === key && sort.direction === 'asc' ? 'desc' : 'asc',
  });

  const thBase = `px-3 sm:px-4 text-small font-medium bg-surface-sunken align-middle break-words ${
    stickyHeader ? 'sticky top-0 z-10' : ''
  }`;
  // The pinned first column: opaque so scrolled cells slide under it, with a right edge so you can see it is pinned.
  const pinned = (isHeader: boolean) =>
    stickyFirstColumn && !cards
      ? `max-sm:sticky max-sm:left-0 ${isHeader ? 'max-sm:z-20' : 'max-sm:z-[1]'} max-sm:border-r max-sm:border-stroke ${
          isHeader ? 'max-sm:bg-surface-sunken' : 'max-sm:bg-surface-raised'
        }`
      : '';

  const showEmpty = !loading && rows.length === 0;
  const hideOf = (c: TableColumn<T>) => (c.hideBelow ? (cards ? hideCardsCls : hideCls)[c.hideBelow] : '');
  const printOf = (c: TableColumn<T>) => (c.printHidden ? 'print:hidden' : '');
  const labelOf = (c: TableColumn<T>) => c.mobileLabel ?? (typeof c.header === 'string' ? c.header : '');
  const cardRole = cards ? { role: 'table' } : {};

  const selectedMarker = 'shadow-[inset_3px_0_0_0_var(--color-stroke-brand)]';

  return (
    <div
      className={['bg-surface-raised border border-stroke rounded-lg shadow-card overflow-hidden', className]
        .filter(Boolean)
        .join(' ')}
    >
      {loading && (
        <div className="flex items-center border-b border-stroke bg-surface-selected-subtle px-4 py-2.5">
          <Spinner size="sm" label={loadingLabel} />
        </div>
      )}
      <div
        ref={scrollRef}
        className="overflow-x-auto"
        style={maxHeight !== undefined ? { maxHeight, overflowY: 'auto' } : undefined}
        // A scrollable region must be reachable by keyboard.
        tabIndex={overflowing ? 0 : undefined}
        role={overflowing ? 'region' : undefined}
        aria-label={overflowing ? caption ?? 'Table' : undefined}
      >
        <table
          {...cardRole}
          className={`w-full border-collapse text-small text-fg tabular-nums ${cards ? 'max-sm:block' : ''}`}
          aria-busy={loading || undefined}
        >
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className={cards ? 'max-sm:sr-only' : undefined} {...(cards ? { role: 'rowgroup' } : {})}>
            <tr className={`${density === 'sm' ? 'h-9 pointer-coarse:h-11' : 'h-12 pointer-coarse:h-14'} border-b border-stroke`} {...(cards ? { role: 'row' } : {})}>
              {selectable && (
                <th scope="col" className={`${thBase} w-12 text-fg-subtle`} {...(cards ? { role: 'columnheader' } : {})}>
                  <Checkbox
                    bare
                    checked={allSelected}
                    indeterminate={selectedCount > 0 && !allSelected}
                    onChange={toggleAll}
                    aria-label={selectAllLabel}
                  />
                </th>
              )}
              {expandable && (
                <th scope="col" className={`${thBase} w-12`} {...(cards ? { role: 'columnheader' } : {})}>
                  <span className="sr-only">{expandColumnLabel}</span>
                </th>
              )}
              {columns.map((c, ci) => {
                const active = sort?.key === c.key;
                const ariaSort = c.sortable ? (active ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : 'none') : undefined;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={ariaSort}
                    style={c.width !== undefined ? { width: c.width } : undefined}
                    className={`${thBase} ${alignCls[c.align ?? 'left']} ${active ? 'text-fg-brand' : 'text-fg-subtle'} ${
                      hideOf(c)
                    } ${printOf(c)} ${ci === 0 ? pinned(true) : ''}`}
                    {...(cards ? { role: 'columnheader' } : {})}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        onClick={() => onSortChange?.(nextSort(c.key))}
                        className={`-mx-1.5 inline-flex min-h-8 items-center gap-1 rounded-sm px-1.5 text-left font-medium hover:bg-surface-neutral hover:text-fg pointer-coarse:min-h-11 ${transition} ${focusRing} ${
                          active ? 'text-fg-brand' : ''
                        }`}
                      >
                        {c.header}
                        {active ? (
                          sort!.direction === 'asc' ? (
                            <ArrowUp width={16} height={16} aria-hidden="true" className="shrink-0 text-fg-brand" />
                          ) : (
                            <ArrowDown width={16} height={16} aria-hidden="true" className="shrink-0 text-fg-brand" />
                          )
                        ) : (
                          <ChevronsUpDown width={16} height={16} aria-hidden="true" className="shrink-0 text-icon-subtle" />
                        )}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className={cards ? 'max-sm:block' : undefined} {...(cards ? { role: 'rowgroup' } : {})}>
            {loading &&
              Array.from({ length: loadingRows }).map((_, i) => (
                <tr key={`sk-${i}`} className={`${rowH} border-b border-stroke last:border-b-0`}>
                  {Array.from({ length: colCount }).map((__, j) => (
                    <td
                      key={j}
                      className={`px-3 sm:px-4 ${
                        j >= leadCols && columns[j - leadCols]?.hideBelow ? hideCls[columns[j - leadCols].hideBelow!] : ''
                      }`}
                    >
                      <Skeleton className="h-3.5 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading &&
              rows.map((row, i) => {
                const k = keys[i];
                const selected = selectedKeys.includes(k);
                const isOpen = expandable && openKeys.includes(k);
                const detailId = `${baseId}-detail-${i}`;
                return (
                  <React.Fragment key={k}>
                  <tr
                    aria-selected={selectable ? selected : undefined}
                    onClick={onRowClick ? () => onRowClick(row, i) : undefined}
                    onKeyDown={
                      onRowClick
                        ? (e) => {
                            if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                              e.preventDefault();
                              onRowClick(row, i);
                            }
                          }
                        : undefined
                    }
                    tabIndex={onRowClick ? 0 : undefined}
                    {...(cards ? { role: 'row' } : {})}
                    className={`${rowH} border-b border-stroke last:border-b-0 ${transition} ${
                      selected ? `bg-surface-selected-subtle hover:bg-action-primary-subtle-hover ${selectedMarker}` : 'hover:bg-surface-neutral'
                    } ${onRowClick ? `cursor-pointer ${focusRing}` : ''} ${
                      cards ? 'max-sm:block max-sm:h-auto max-sm:pointer-coarse:h-auto max-sm:px-4 max-sm:py-3' : ''
                    }`}
                  >
                    {selectable && (
                      <td
                        className={`px-3 sm:px-4 w-12 ${cards ? 'max-sm:block max-sm:px-0 max-sm:pb-1' : ''}`}
                        onClick={(e) => e.stopPropagation()}
                        {...(cards ? { role: 'cell' } : {})}
                      >
                        <Checkbox
                          bare
                          checked={selected}
                          onChange={() => toggleRow(k)}
                          aria-label={selectRowLabel(row, i)}
                        />
                      </td>
                    )}
                    {expandable && (
                      <td
                        className={`px-3 sm:px-4 w-12 ${cards ? 'max-sm:block max-sm:px-0 max-sm:pb-1' : ''} print:hidden`}
                        onClick={(e) => e.stopPropagation()}
                        {...(cards ? { role: 'cell' } : {})}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={isOpen ? detailId : undefined}
                          aria-label={isOpen ? collapseLabel(row, i) : expandLabel(row, i)}
                          onClick={() => toggleExpand(k, row)}
                          className={`-mx-1.5 inline-flex h-8 w-8 items-center justify-center rounded-sm text-fg-subtle hover:bg-surface-neutral hover:text-fg pointer-coarse:h-11 pointer-coarse:w-11 ${transition} ${focusRing}`}
                        >
                          <svg
                            aria-hidden="true"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={`transition-transform duration-150 motion-reduce:transition-none ${isOpen ? 'rotate-90' : ''}`}
                          >
                            <path d="M9 6l6 6-6 6" />
                          </svg>
                        </button>
                      </td>
                    )}
                    {columns.map((c, ci) => {
                      const content = c.cell ? c.cell(row, i) : (row as Record<string, React.ReactNode>)[c.key];
                      const text = typeof content === 'string' || typeof content === 'number' ? String(content) : undefined;
                      const label = labelOf(c);
                      return (
                        <td
                          key={c.key}
                          data-label={cards ? label : undefined}
                          data-card-extra={cards && c.hideBelow ? '' : undefined}
                          title={c.truncate ? text : undefined}
                          {...(cards ? { role: 'cell' } : {})}
                          className={`px-3 sm:px-4 align-middle ${alignCls[c.align ?? 'left']} ${
                            c.truncate ? 'max-w-0 truncate' : 'break-words'
                          } ${hideOf(c)} ${printOf(c)} ${ci === 0 ? pinned(false) : ''} ${
                            cards
                              ? `max-sm:flex max-sm:max-w-none max-sm:items-baseline max-sm:justify-between max-sm:gap-3 max-sm:px-0 max-sm:py-1 max-sm:text-right max-sm:whitespace-normal ${
                                  label ? "max-sm:before:shrink-0 max-sm:before:text-left max-sm:before:font-medium max-sm:before:text-fg-subtle max-sm:before:content-[attr(data-label)]" : ''
                                }`
                              : ''
                          }`}
                        >
                          {content}
                        </td>
                      );
                    })}
                  </tr>
                  {isOpen && (
                    <tr id={detailId} className={`border-b border-stroke bg-surface-sunken last:border-b-0 ${cards ? 'max-sm:block' : ''}`} {...(cards ? { role: 'row' } : {})}>
                      <td colSpan={colCount} className={`px-4 py-4 break-words ${cards ? 'max-sm:block' : ''}`} {...(cards ? { role: 'cell' } : {})}>
                        {renderExpanded!(row, i)}
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                );
              })}
            {showEmpty && (
              <tr {...(cards ? { role: 'row', className: 'max-sm:block' } : {})}>
                <td colSpan={colCount} {...(cards ? { role: 'cell', className: 'max-sm:block' } : {})}>
                  <EmptyState title="Nothing to show yet" description="When there are rows to show, they will appear here." {...empty} />
                </td>
              </tr>
            )}
          </tbody>
          {footer && !loading && rows.length > 0 && (
            <tfoot className={cards ? 'max-sm:block' : undefined} {...(cards ? { role: 'rowgroup' } : {})}>
              <tr className={`border-t-2 border-stroke bg-surface-sunken font-semibold text-fg tabular-nums ${density === 'sm' ? 'h-9 pointer-coarse:h-11' : 'h-12 pointer-coarse:h-14'} ${cards ? 'max-sm:block max-sm:h-auto max-sm:pointer-coarse:h-auto max-sm:px-4 max-sm:py-3' : ''}`} {...(cards ? { role: 'row' } : {})}>
                {leadCols > 0 && <td colSpan={leadCols} className={cards ? 'max-sm:hidden' : undefined} {...(cards ? { role: 'cell' } : {})} />}
                {columns.map((c, ci) => {
                  const label = labelOf(c);
                  return (
                    <td
                      key={c.key}
                      data-label={cards ? label : undefined}
                      {...(cards ? { role: 'cell' } : {})}
                      className={`px-3 sm:px-4 align-middle break-words ${alignCls[c.align ?? 'left']} ${cards && footer[c.key] === undefined ? 'max-sm:hidden' : ''} ${hideOf(c)} ${printOf(c)} ${ci === 0 ? pinned(true) : ''} ${
                        cards
                          ? `max-sm:flex max-sm:items-baseline max-sm:justify-between max-sm:gap-3 max-sm:px-0 max-sm:py-1 max-sm:text-right ${
                              label ? 'max-sm:before:shrink-0 max-sm:before:text-left max-sm:before:font-medium max-sm:before:text-fg-subtle max-sm:before:content-[attr(data-label)]' : ''
                            }`
                          : ''
                      }`}
                    >
                      {footer[c.key]}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {!cards && overflowing && !atEnd && (
        <p className="flex items-center gap-1.5 border-t border-stroke bg-surface-sunken px-4 py-2 text-small text-fg-subtle sm:hidden" data-table-scroll-hint="">
          <ArrowRight width={16} height={16} aria-hidden="true" className="shrink-0" />
          {scrollHint}
        </p>
      )}
    </div>
  );
}
