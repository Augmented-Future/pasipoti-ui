import React, { useCallback, useId, useRef, useState } from 'react';
import { fieldFocusWithin, fieldHover, fieldTransition, focusRing } from './focusRing';

type SearchInputSize = 'sm' | 'md';

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'onChange'> {
  /** Controlled value. Omit for uncontrolled use (then use `defaultValue`). */
  value?: string;
  defaultValue?: string;
  /** Fires with the new text on every change AND when cleared (`''`). */
  onValueChange?: (value: string) => void;
  /** Native change event, if you need it. */
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  /** Fires when the clear button is pressed or Escape clears the field. */
  onClear?: () => void;
  /** Accessible name when there is no visible label. Defaults to the placeholder, then "Search". */
  label?: string;
  /** Accessible name of the clear button. */
  clearLabel?: string;
  /** `md` = 40px (default, matches Input and Button), `sm` = 32px. */
  size?: SearchInputSize;
  /**
   * Right-hand slot after the clear button: a filter button, a keyboard-shortcut hint.
   * Keep it to controls up to 28px tall (24px in `sm`).
   */
  endSlot?: React.ReactNode;
  /** Shows a spinner in place of the magnifier while results are on their way, and tells screen readers. */
  loading?: boolean;
  /** Words announced to screen readers while `loading`. Default "Searching…". */
  loadingText?: string;
  /** Class for the outer wrapper. The toolbar controls width; the component is `w-full`. */
  className?: string;
}

/*
 * SearchInput: the one search field every Pasipoti product uses.
 *
 * Shape: a full pill (`rounded-pill`). This is a deliberate, documented exception to
 * the PDS rule that limits pills to badges and chips: the search field is the one input
 * that reads as a pill across the benchmark (Google, Material search bar) and the
 * product owner asked for it (2026-12-06). Plain text inputs stay `rounded-md`.
 *
 * Height 40 (32 compact) so it lines up with Button and Input. Left icon 16px, clear
 * button appears only when there is text. The wrapper owns the border and focus ring
 * so the ring wraps the whole pill, including the end slot.
 */
const wrapperBase =
  `group relative flex items-center w-full rounded-pill border border-stroke-input bg-surface-raised text-fg ${fieldHover} ${fieldFocusWithin} ${fieldTransition} has-[:disabled]:bg-surface-sunken has-[:disabled]:text-fg-disabled has-[:disabled]:hover:border-stroke-input`;

const wrapperSize: Record<SearchInputSize, string> = {
  sm: 'h-8 pointer-coarse:h-10 pl-3 pr-1',
  md: 'h-10 pointer-coarse:h-12 pl-4 pr-1.5',
};

const clearSize: Record<SearchInputSize, string> = {
  // Visible size + an ::after that pads the tap area to 44px on touch.
  sm: "h-6 w-6 pointer-coarse:h-8 pointer-coarse:w-8 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 pointer-coarse:after:content-['']",
  md: "h-7 w-7 pointer-coarse:h-9 pointer-coarse:w-9 pointer-coarse:after:absolute pointer-coarse:after:-inset-1 pointer-coarse:after:content-['']",
};

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2" />
    <path d="M14 14l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const SearchSpinner = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" className="animate-spin text-icon-brand motion-reduce:animate-none">
    <circle className="opacity-30" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

const ClearIcon = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      defaultValue = '',
      onValueChange,
      onChange,
      onClear,
      onKeyDown,
      label,
      clearLabel = 'Clear search',
      size = 'md',
      endSlot,
      loading = false,
      loadingText = 'Searching…',
      className = '',
      placeholder,
      disabled,
      id,
      ...props
    },
    forwardedRef,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const isControlled = value !== undefined;
    const [inner, setInner] = useState(defaultValue);
    const current = isControlled ? value : inner;

    const innerRef = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLInputElement | null>).current = node;
      },
      [forwardedRef],
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setInner(e.target.value);
      onChange?.(e);
      onValueChange?.(e.target.value);
    };

    const clear = () => {
      if (!isControlled) setInner('');
      onClear?.();
      onValueChange?.('');
      innerRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e);
      if (!e.defaultPrevented && e.key === 'Escape' && current) {
        e.preventDefault();
        clear();
      }
    };

    const accessibleName = label ?? placeholder ?? 'Search';

    return (
      <div role="search" className={`${wrapperBase} ${wrapperSize[size]} ${className}`.trim()}>
        <span className="shrink-0 mr-2 text-icon-subtle transition-colors duration-150 group-focus-within:text-icon-brand motion-reduce:transition-none" aria-hidden="true">
          {loading ? <SearchSpinner /> : <SearchIcon />}
        </span>
        {loading && (
          <span role="status" className="sr-only">
            {loadingText}
          </span>
        )}
        <input
          ref={setRefs}
          id={inputId}
          type="search"
          aria-label={accessibleName}
          placeholder={placeholder}
          disabled={disabled}
          aria-busy={loading || undefined}
          value={current}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="flex-1 min-w-0 h-full truncate bg-transparent text-sm pointer-coarse:text-base text-fg placeholder:text-fg-subtlest outline-none disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
          {...props}
        />
        {current && !disabled && (
          <button
            type="button"
            onClick={clear}
            aria-label={clearLabel}
            className={`relative shrink-0 inline-flex items-center justify-center rounded-pill text-icon-subtle hover:bg-surface-neutral hover:text-icon active:bg-surface-neutral-press transition-colors duration-150 ease-out motion-reduce:transition-none ${focusRing} ${clearSize[size]}`}
          >
            <ClearIcon />
          </button>
        )}
        {endSlot && <span className="shrink-0 ml-1 inline-flex items-center gap-1">{endSlot}</span>}
      </div>
    );
  },
);

SearchInput.displayName = 'SearchInput';
