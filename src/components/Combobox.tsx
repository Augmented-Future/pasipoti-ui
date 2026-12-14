import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Check } from '../icons/icons';
import { fieldFocus, fieldFocusError, fieldHover, fieldTransition } from './focusRing';
import { useEnter } from './motion';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';
import { Chip } from './Chip';
import { Spinner } from './Spinner';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

/** One row in the popup (an option, or the "Add x" create row). */
export interface ListboxItem extends ComboboxOption {
  create?: boolean;
}

/** First enabled index at/after `from` moving by `step`, wrapping; -1 when none. */
export function nextEnabled(items: ListboxItem[], from: number, step: 1 | -1): number {
  const n = items.length;
  if (!n) return -1;
  for (let i = 1; i <= n; i += 1) {
    const idx = (((from + step * i) % n) + n) % n;
    if (!items[idx].disabled) return idx;
  }
  return -1;
}

export interface ListboxPopupProps {
  id: string;
  items: ListboxItem[];
  activeIndex: number;
  selectedValue?: string | null;
  loading?: boolean;
  loadingText: string;
  /** Text shown when there are no items; omit to hide the empty row. */
  emptyText?: string;
  createLabel?: (text: string) => string;
  query?: string;
  onSelect: (item: ListboxItem) => void;
  onHover: (index: number) => void;
  'aria-label'?: string;
}

export const optionId = (listId: string, i: number) => `${listId}-opt-${i}`;

/** Popup used by Combobox and ChipInput (not part of the public API). */
export function ListboxPopup({
  id,
  items,
  activeIndex,
  selectedValue,
  loading,
  loadingText,
  emptyText,
  createLabel,
  query = '',
  onSelect,
  onHover,
  'aria-label': ariaLabel,
}: ListboxPopupProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const popupRef = useEnter<HTMLDivElement>(true, 'pop');
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[id="${optionId(id, activeIndex)}"]`);
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, id]);

  return (
    <div ref={popupRef} className="absolute left-0 top-full z-50 mt-1 w-full overflow-hidden rounded-lg border border-stroke bg-surface-overlay shadow-overlay">
      <ul
        ref={listRef}
        id={id}
        role="listbox"
        aria-label={ariaLabel}
        className={`max-h-60 overflow-auto py-1 ${items.length ? '' : 'hidden'}`}
      >
        {items.map((item, i) => {
          const active = i === activeIndex;
          const selected = !item.create && item.value === selectedValue;
          return (
            <li
              key={item.create ? '__create__' : item.value}
              id={optionId(id, i)}
              role="option"
              aria-selected={selected}
              aria-disabled={item.disabled || undefined}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => !item.disabled && onHover(i)}
              onClick={() => !item.disabled && onSelect(item)}
              className={`flex items-center gap-2 px-3 py-2 pointer-coarse:min-h-11 text-sm pointer-coarse:text-base ${
                item.disabled ? 'cursor-not-allowed text-fg-disabled' : 'cursor-pointer text-fg'
              } ${active ? 'bg-surface-selected-subtle' : ''}`}
            >
              {item.icon && (
                <span className="shrink-0 text-icon-subtle" aria-hidden="true">
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate" title={item.create ? undefined : item.label}>
                  {item.create ? (createLabel ? createLabel(query) : `Add "${query}"`) : item.label}
                </span>
                {item.description && <span className="block truncate text-xs pointer-coarse:text-sm text-fg-subtle" title={item.description}>{item.description}</span>}
              </span>
              {selected && <Check width={16} height={16} className="shrink-0 text-fg-brand" aria-hidden="true" />}
            </li>
          );
        })}
      </ul>
      {loading && (
        <div role="status" className="flex items-center gap-2 px-3 py-2 text-sm text-fg-subtle">
          <Spinner size="sm" />
          <span>{loadingText}</span>
        </div>
      )}
      {!loading && items.length === 0 && emptyText && (
        <div role="status" className="px-3 py-2 text-sm text-fg-subtle">
          {emptyText}
        </div>
      )}
    </div>
  );
}

export interface ComboboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'size' | 'type' | 'role'
  > {
  options: ComboboxOption[];
  /** Selected option value, or null/undefined for none. */
  value?: string | null;
  onChange?: (value: string | null, option?: ComboboxOption) => void;
  /**
   * Fires on every keystroke. When provided the options are NOT filtered locally:
   * the parent searches (async) and passes the results back in `options`.
   */
  onInputChange?: (text: string) => void;
  loading?: boolean;
  loadingText?: string;
  emptyText?: string;
  /** Offer an "Add x" row for text that matches no option. */
  allowCreate?: boolean;
  onCreate?: (text: string) => void;
  createLabel?: (text: string) => string;
  /** Accessible name of the popup list. Defaults to the label. */
  listboxLabel?: string;
  label?: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  /** `md` = 40px (default), `sm` = 32px. */
  inputSize?: 'sm' | 'md';
  /** Class for the outer wrapper (width, margin). The wrapper is full width unless this sets a width. */
  wrapperClassName?: string;
  className?: string;
  /**
   * Multi-add mode (guests, people, locations): choosing an option adds it and KEEPS the list open, so
   * several can be picked in a row. Chosen items show as removable chips under the field and leave the
   * list. Use `values` / `onValuesChange` instead of `value` / `onChange`. With `allowCreate`, Enter (or the
   * "Add x" row) adds the typed text as its own value. Async search works as in single mode (`onInputChange`).
   */
  multiple?: boolean;
  /** Chosen values (multiple mode). Omit to let the Combobox keep them itself. */
  values?: string[];
  /** Called with the new list of values and their options (a created item has `value` = `label` = the typed text). */
  onValuesChange?: (values: string[], options: ComboboxOption[]) => void;
  /** Accessible name of each chip's remove button. Default "Remove <label>". */
  removeLabel?: (label: string) => string;
  /** Screen-reader announcement after adding / removing. Defaults "Added <label>" / "Removed <label>". */
  addedLabel?: (label: string) => string;
  removedLabel?: (label: string) => string;
  /** Accessible name of the chip list. Default "Selected". */
  chipsLabel?: string;
}

const baseClasses =
  `w-full min-w-0 truncate pl-3 pr-9 rounded-md bg-surface-raised text-fg text-sm pointer-coarse:text-base border placeholder:text-fg-subtlest disabled:bg-surface-sunken disabled:text-fg-disabled disabled:cursor-not-allowed disabled:hover:border-stroke-input ${fieldTransition}`;
const sizeClasses = { sm: 'h-8 pointer-coarse:h-10', md: 'h-10 pointer-coarse:h-12' } as const;

/** Single-select combobox (WAI-ARIA 1.2 list autocomplete) with async search and free-text creation. */
export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options,
      value,
      onChange,
      onInputChange,
      loading,
      loadingText = 'Loading…',
      emptyText = 'No results',
      allowCreate,
      onCreate,
      createLabel,
      listboxLabel,
      label,
      error,
      hint,
      optional,
      requiredText,
      optionalText,
      inputSize = 'md',
      className = '',
      wrapperClassName = '',
      multiple = false,
      values: valuesProp,
      onValuesChange,
      removeLabel,
      addedLabel = (l: string) => `Added ${l}`,
      removedLabel = (l: string) => `Removed ${l}`,
      chipsLabel = 'Selected',
      id,
      required,
      disabled,
      onKeyDown,
      onBlur,
      onFocus,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const listId = `${inputId}-list`;
    const descId = error || hint ? `${inputId}-desc` : undefined;

    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState<string | null>(null); // null = show the selected label
    const [active, setActive] = useState(-1);
    const pickedRef = useRef<ComboboxOption | undefined>(undefined);
    // Multiple mode: chosen values (controlled via `values`, else kept here) and a label memory for values no longer in `options`.
    const [ownValues, setOwnValues] = useState<string[]>([]);
    const chosen = multiple ? valuesProp ?? ownValues : [];
    const labelMemory = useRef<Map<string, ComboboxOption>>(new Map());
    const [announce, setAnnounce] = useState('');
    if (multiple) options.forEach((o) => labelMemory.current.set(o.value, o));
    const optionOf = (v: string): ComboboxOption => labelMemory.current.get(v) ?? { value: v, label: v };

    const fromOptions = value != null ? options.find((o) => o.value === value) : undefined;
    if (fromOptions) pickedRef.current = fromOptions;
    const selected = value == null ? undefined : fromOptions ?? (pickedRef.current?.value === value ? pickedRef.current : undefined);
    const text = multiple ? query ?? '' : query ?? selected?.label ?? '';
    const typed = (query ?? '').trim();

    let items: ListboxItem[] = multiple ? options.filter((o) => !chosen.includes(o.value)) : options;
    if (!onInputChange && typed) {
      const q = typed.toLowerCase();
      items = items.filter((o) => o.label.toLowerCase().includes(q));
    }
    if (allowCreate && typed && !options.some((o) => o.label.toLowerCase() === typed.toLowerCase()) && !(multiple && chosen.some((v) => optionOf(v).label.toLowerCase() === typed.toLowerCase()))) {
      items = [...items, { value: '__create__', label: typed, create: true }];
    }

    const showEmpty = items.length === 0 && !loading && (!!typed || !onInputChange);
    const popupOpen = open && !disabled && (items.length > 0 || !!loading || showEmpty);

    const close = () => {
      setOpen(false);
      setQuery(null);
      setActive(-1);
    };

    const commitValues = (next: string[], changed: ComboboxOption, added: boolean) => {
      if (!valuesProp) setOwnValues(next);
      onValuesChange?.(next, next.map(optionOf));
      setAnnounce((added ? addedLabel : removedLabel)(changed.label));
    };

    const addMany = (item: ListboxItem) => {
      const opt: ComboboxOption = item.create ? { value: typed, label: typed } : item;
      if (item.create) onCreate?.(typed);
      labelMemory.current.set(opt.value, opt);
      if (!chosen.includes(opt.value)) commitValues([...chosen, opt.value], opt, true);
      // Keep the list open for the next pick; start the next search from empty.
      setQuery(null);
      setActive(-1);
      onInputChange?.('');
    };

    const removeValue = (v: string) => {
      commitValues(chosen.filter((x) => x !== v), optionOf(v), false);
    };

    const select = (item: ListboxItem) => {
      if (item.disabled) return;
      if (multiple) {
        addMany(item);
        return;
      }
      if (item.create) {
        onCreate?.(typed);
      } else {
        pickedRef.current = item;
        onChange?.(item.value, item);
      }
      close();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || disabled) return;
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          if (!popupOpen) setOpen(true);
          else setActive((a) => nextEnabled(items, a, 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (!popupOpen) setOpen(true);
          else setActive((a) => nextEnabled(items, a < 0 ? 0 : a, -1));
          break;
        case 'Home':
          if (popupOpen) {
            e.preventDefault();
            setActive(nextEnabled(items, -1, 1));
          }
          break;
        case 'End':
          if (popupOpen) {
            e.preventDefault();
            setActive(nextEnabled(items, 0, -1));
          }
          break;
        case 'Enter':
          if (popupOpen && active >= 0 && items[active]) {
            e.preventDefault();
            select(items[active]);
          } else if (multiple && allowCreate && typed) {
            // Free-text add: Enter adds what was typed.
            e.preventDefault();
            select({ value: '__create__', label: typed, create: true });
          }
          break;
        case 'Backspace':
          if (multiple && !text && chosen.length) removeValue(chosen[chosen.length - 1]);
          break;
        case 'Escape':
          if (popupOpen) {
            e.preventDefault();
            e.stopPropagation();
            close();
          }
          break;
        case 'Tab':
          close();
          break;
        default:
      }
    };

    const inputClasses = [
      baseClasses,
      sizeClasses[inputSize],
      error ? `border-stroke-danger ${fieldFocusError}` : `border-stroke-input ${fieldHover} ${fieldFocus}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={fieldWrapperClasses(wrapperClassName)}>
        {label && (
          <FieldLabel
            htmlFor={inputId}
            required={required}
            optional={optional && !required}
            requiredText={requiredText}
            optionalText={optionalText}
          >
            {label}
          </FieldLabel>
        )}
        <div className="relative">
          {/* ds-exception: combobox input (needs role=combobox + ARIA wiring Input does not expose) */}
          <input
            ref={ref}
            {...rest}
            id={inputId}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={popupOpen}
            aria-controls={popupOpen ? listId : undefined}
            aria-activedescendant={popupOpen && active >= 0 ? optionId(listId, active) : undefined}
            aria-label={!label ? rest['aria-label'] ?? rest.placeholder : rest['aria-label']}
            aria-invalid={error ? true : undefined}
            aria-describedby={descId}
            aria-busy={loading || undefined}
            required={required}
            disabled={disabled}
            value={text}
            className={inputClasses}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(-1);
              onInputChange?.(e.target.value);
            }}
            onFocus={(e) => {
              onFocus?.(e);
            }}
            onClick={() => !disabled && setOpen(true)}
            onKeyDown={handleKeyDown}
            onBlur={(e) => {
              onBlur?.(e);
              close();
            }}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-icon-subtle" aria-hidden="true">
            {loading ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" focusable="false" className="animate-spin text-icon-brand motion-reduce:animate-none">
                <circle className="opacity-30" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <ChevronDown width={16} height={16} />
            )}
          </span>
          {popupOpen && (
            <ListboxPopup
              id={listId}
              items={items}
              activeIndex={active}
              selectedValue={multiple ? undefined : value}
              loading={loading}
              loadingText={loadingText}
              emptyText={showEmpty ? emptyText : undefined}
              createLabel={createLabel}
              query={typed}
              onSelect={select}
              onHover={setActive}
              aria-label={listboxLabel ?? label}
            />
          )}
        </div>
        {multiple && chosen.length > 0 && (
          <ul aria-label={chipsLabel} className="mt-1 flex min-w-0 flex-wrap gap-2">
            {chosen.map((v) => {
              const o = optionOf(v);
              return (
                <li key={v} className="flex min-w-0 max-w-full">
                  <Chip onRemove={disabled ? undefined : () => removeValue(v)} removeLabel={removeLabel ? removeLabel(o.label) : undefined} disabled={disabled}>
                    {o.label}
                  </Chip>
                </li>
              );
            })}
          </ul>
        )}
        {multiple && (
          <span role="status" className="sr-only">
            {announce}
          </span>
        )}
        <FieldMessage id={descId} error={error} hint={hint} />
      </div>
    );
  },
);

Combobox.displayName = 'Combobox';
