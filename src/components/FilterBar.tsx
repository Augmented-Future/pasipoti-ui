import React from 'react';
import { SearchInput } from './SearchInput';
import { Select, type SelectOption } from './Select';

export interface FilterDef {
  key: string;
  /** Accessible name of the select. */
  label: string;
  options: SelectOption[];
  /** Text of the entry that clears the filter (value ''). */
  allLabel: string;
  value: string;
  onChange: (value: string) => void;
}

export interface FilterBarProps {
  search?: { value: string; onChange: (value: string) => void; label: string; placeholder?: string; clearLabel?: string };
  filters?: FilterDef[];
  /** How many rows match. Omit (null) while loading: a count is never invented. */
  count?: number | null;
  /** Words for the count, e.g. (n) => `${n} results`. */
  countLabel?: (count: number) => string;
  groupLabel?: string;
  /** Extra controls on the right (a "New" button). */
  children?: React.ReactNode;
  className?: string;
}

/*
 * FilterBar: search + filters + result count in one wrapping row. Controlled and router-agnostic:
 * the app decides where state lives (URL query is recommended so filtered lists survive a refresh,
 * can be shared and work with the back button) and debounces search if it fetches.
 */
export const FilterBar: React.FC<FilterBarProps> = ({
  search,
  filters = [],
  count,
  countLabel = (n) => (n === 1 ? '1 result' : `${n} results`),
  groupLabel = 'Filters',
  children,
  className = '',
}) => (
  <div role="group" aria-label={groupLabel} className={`mb-4 flex flex-wrap items-center gap-2 ${className}`.trim()}>
    {search && (
      <div className="w-full sm:w-64">
        <SearchInput
          label={search.label}
          placeholder={search.placeholder ?? search.label}
          clearLabel={search.clearLabel}
          value={search.value}
          onValueChange={search.onChange}
        />
      </div>
    )}
    {filters.map((f) => (
      <Select
        key={f.key}
        aria-label={f.label}
        wrapperClassName="w-full sm:w-44"
        options={f.options}
        emptyLabel={f.allLabel}
        value={f.value}
        onChange={f.onChange}
      />
    ))}
    {count != null && (
      <p className="ml-auto text-small text-fg-subtle tabular-nums" aria-live="polite">
        {countLabel(count)}
      </p>
    )}
    {children && <div className={count != null ? '' : 'ml-auto'}>{children}</div>}
  </div>
);
FilterBar.displayName = 'PasipotiFilterBar';
