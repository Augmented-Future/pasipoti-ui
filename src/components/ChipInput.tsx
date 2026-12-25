import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle } from '../icons/icons';
import { Chip } from './Chip';
import { fieldHover, fieldTransition } from './focusRing';
import { ListboxPopup, nextEnabled, optionId } from './Combobox';
import type { ComboboxOption, ListboxItem } from './Combobox';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';

/** What a custom token (`renderToken`) gets to work with. */
export interface ChipTokenApi {
  value: string;
  invalid: boolean;
  /** The message from `validate`, when it gave one. */
  error?: string;
  disabled: boolean;
  /** Removes this value and puts the cursor back in the text box. */
  remove: () => void;
  /** Turns this value into a text box so it can be fixed. */
  edit: () => void;
}

export interface ChipInputProps {
  /** Draws each value yourself (a person, a file) instead of the default chip. Keep it focusable. */
  renderToken?: (api: ChipTokenApi) => React.ReactNode;
  /** `plain`: no box of its own, for a field that sits in a ruled row (an email's To line). */
  variant?: 'field' | 'plain';
  value: string[];
  onChange: (next: string[]) => void;
  /**
   * Per-chip validation. Return true/undefined when valid, false or an error message when invalid.
   * Invalid chips stay (so the user can fix them) and render in the danger tone.
   */
  validate?: (value: string) => boolean | string | undefined;
  /** Splits pasted/typed text into values. Default: commas, semicolons, newlines. */
  separators?: RegExp;
  /** Keys that commit the typed text. Default Enter, comma, semicolon. Tab and blur always commit. */
  commitKeys?: string[];
  /**
   * Also commit the typed text when Space is pressed (handy for tags and phone numbers). Default false,
   * because names and addresses may contain spaces.
   */
  commitOnSpace?: boolean;
  /**
   * Lets people fix a chip without deleting it: double-click it, or focus it and press Enter. Enter or
   * leaving the box saves, Escape cancels, an empty box removes the chip. Default true.
   */
  editable?: boolean;
  /** Accessible name of the box that appears while a chip is edited: (value) => label. Default "Edit <value>". */
  editLabel?: (value: string) => string;
  /** Cleans a value before it is added (default: trim). */
  normalize?: (raw: string) => string;
  allowDuplicates?: boolean;
  /** Maximum number of chips; extra input is ignored. */
  max?: number;
  /** Called when something was ignored because `max` was reached. */
  onMaxReached?: () => void;
  /** Suggestions shown in the popup. Filtered locally unless `onInputChange` is given (async). */
  suggestions?: ComboboxOption[];
  onInputChange?: (text: string) => void;
  loading?: boolean;
  loadingText?: string;
  emptyText?: string;
  /** Text for a chip's remove button: (value) => label. Default "Remove <value>". */
  removeLabel?: (value: string) => string;
  /** Chip text when it differs from the stored value. */
  renderChip?: (value: string) => React.ReactNode;
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  placeholder?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  id?: string;
  /** `md` = 40px min height (default), `sm` = 32px. */
  inputSize?: 'sm' | 'md';
  /** Class for the outer wrapper (width, margin). The wrapper is full width unless this sets a width. */
  wrapperClassName?: string;
  className?: string;
  'aria-label'?: string;
}

const fieldBase = `flex w-full min-w-0 flex-wrap items-center gap-1 rounded-md border bg-surface-raised px-2 text-sm pointer-coarse:text-base text-fg ${fieldTransition}`;
/* Same highlighter focus as every text field: navy border + yellow halo (danger: red border + red halo). */
const focusWithin = `${fieldHover} focus-within:border-stroke-focused focus-within:ring-[3px] focus-within:ring-focus-halo/70`;
const focusWithinError = 'focus-within:border-stroke-danger focus-within:ring-[3px] focus-within:ring-stroke-danger/25';

const DEFAULT_SEPARATORS = /[,;\n\r]+/;
const DEFAULT_COMMIT_KEYS = ['Enter', ',', ';'];

/** Multi-value tag/address field: chips + a text box. Type then Enter/comma/semicolon/Tab/blur to commit. */
export function ChipInput({
  value,
  onChange,
  validate,
  separators = DEFAULT_SEPARATORS,
  commitKeys: commitKeysProp = DEFAULT_COMMIT_KEYS,
  commitOnSpace = false,
  editable = true,
  editLabel,
  normalize = (s) => s.trim(),
  allowDuplicates = false,
  max,
  onMaxReached,
  suggestions,
  onInputChange,
  loading,
  loadingText = 'Loading…',
  emptyText = 'No results',
  removeLabel,
  renderChip,
  renderToken,
  variant = 'field',
  label,
  error,
  hint,
  required,
  optional,
  requiredText,
  optionalText,
  placeholder,
  disabled,
  autoFocus,
  id,
  inputSize = 'md',
  className = '',
  wrapperClassName = '',
  'aria-label': ariaLabel,
}: ChipInputProps) {
  const commitKeys = commitOnSpace && !commitKeysProp.includes(' ') ? [...commitKeysProp, ' '] : commitKeysProp;
  const autoId = useId();
  const inputId = id ?? autoId;
  const listId = `${inputId}-list`;
  const descId = error || hint ? `${inputId}-desc` : undefined;
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // The chip being edited (its original value) and the text in its box; null when none is.
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const editRef = useRef<HTMLInputElement>(null);
  const editingNow = useRef<string | null>(null); // sync copy so Enter + the blur it causes save only once

  useEffect(() => {
    if (editing !== null) editRef.current?.select();
  }, [editing]);

  const startEdit = (v: string) => {
    if (disabled || !editable) return;
    editingNow.current = v;
    setEditing(v);
    setEditText(v);
  };

  const finishEdit = (save: boolean) => {
    const original = editingNow.current;
    if (original === null) return;
    editingNow.current = null;
    setEditing(null);
    if (!save) return;
    const v = normalize(editText);
    if (v === original) return;
    if (!v) {
      onChange(value.filter((x) => x !== original));
      return;
    }
    const dup = !allowDuplicates && value.some((x) => x !== original && x.toLowerCase() === v.toLowerCase());
    if (dup) {
      onChange(value.filter((x) => x !== original)); // the same value is already in the list
      return;
    }
    onChange(value.map((x) => (x === original ? v : x)));
  };

  const hasSuggest = !!suggestions || !!onInputChange;
  const typed = text.trim();
  const chosen = new Set(value.map((v) => v.toLowerCase()));
  let items: ListboxItem[] = (suggestions ?? []).filter((s) => allowDuplicates || !chosen.has(s.value.toLowerCase()));
  if (!onInputChange && typed) {
    const q = typed.toLowerCase();
    items = items.filter((s) => s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q));
  }
  const showEmpty = !!emptyText && hasSuggest && !loading && items.length === 0 && !!typed && !!onInputChange;
  const popupOpen = open && !disabled && hasSuggest && !!typed && (items.length > 0 || !!loading || showEmpty);

  const reached = max !== undefined && value.length >= max;

  const add = (raws: string[]) => {
    const next = [...value];
    const seen = new Set(next.map((v) => v.toLowerCase()));
    let ignored = false;
    for (const raw of raws) {
      const v = normalize(raw);
      if (!v) continue;
      if (!allowDuplicates && seen.has(v.toLowerCase())) continue;
      if (max !== undefined && next.length >= max) {
        ignored = true;
        break;
      }
      seen.add(v.toLowerCase());
      next.push(v);
    }
    if (next.length !== value.length) onChange(next);
    if (ignored) onMaxReached?.();
  };

  const reset = () => {
    setText('');
    setOpen(false);
    setActive(-1);
    onInputChange?.('');
  };

  const commitText = () => {
    if (!typed) return;
    add(text.split(separators));
    reset();
  };

  const pick = (item: ListboxItem) => {
    add([item.value]);
    reset();
    inputRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (popupOpen && e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => nextEnabled(items, a, 1));
    } else if (popupOpen && e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => nextEnabled(items, a < 0 ? 0 : a, -1));
    } else if (popupOpen && active >= 0 && items[active] && (e.key === 'Enter' || e.key === 'Tab')) {
      e.preventDefault();
      pick(items[active]);
    } else if (commitKeys.includes(e.key)) {
      if (typed) {
        e.preventDefault();
        commitText();
      } else if (e.key !== 'Enter') {
        e.preventDefault(); // swallow stray separators
      }
    } else if (e.key === 'Tab') {
      commitText(); // keep default so focus moves on
    } else if (e.key === 'Escape' && popupOpen) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === 'Backspace' && text === '' && value.length > 0) {
      e.preventDefault();
      onChange(value.slice(0, -1));
    }
  };

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (!new RegExp(separators.source).test(pasted)) return; // single token: normal paste
    e.preventDefault();
    add((text + pasted).split(separators));
    reset();
  };

  const fieldClasses = [
    fieldBase,
    inputSize === 'sm' ? 'min-h-8 py-0.5 pointer-coarse:min-h-10' : 'min-h-10 py-1 pointer-coarse:min-h-12 pointer-coarse:py-1.5',
    variant === 'plain'
      ? 'border-transparent !px-0'
      : error
        ? `border-stroke-danger ${focusWithinError}`
        : `border-stroke-input ${focusWithin}`,
    disabled ? 'bg-surface-sunken cursor-not-allowed' : 'cursor-text',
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
        <div
          className={fieldClasses}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              e.preventDefault();
              inputRef.current?.focus();
            }
          }}
        >
          {value.map((v) => {
            if (editing === v) {
              return (
                // ds-exception: inline chip editor (bare input inside the field chrome)
                <input
                  key={v}
                  ref={editRef}
                  type="text"
                  value={editText}
                  size={Math.max(editText.length, 4)}
                  aria-label={editLabel ? editLabel(v) : `Edit ${v}`}
                  autoComplete="off"
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      finishEdit(true);
                      inputRef.current?.focus();
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      e.stopPropagation();
                      finishEdit(false);
                      inputRef.current?.focus();
                    }
                  }}
                  onBlur={() => finishEdit(true)}
                  className="h-6 pointer-coarse:h-8 min-w-0 max-w-full rounded-pill border border-stroke-focused bg-surface-raised px-2 text-sm text-fg focus:outline-none"
                />
              );
            }
            const result = validate ? validate(v) : true;
            const invalid = result === false || typeof result === 'string';
            if (renderToken) {
              return (
                <React.Fragment key={v}>
                  {renderToken({
                    value: v,
                    invalid,
                    error: typeof result === 'string' ? result : undefined,
                    disabled: !!disabled,
                    remove: () => {
                      onChange(value.filter((x) => x !== v));
                      inputRef.current?.focus();
                    },
                    edit: () => startEdit(v),
                  })}
                </React.Fragment>
              );
            }
            return (
              <Chip
                key={v}
                size="sm"
                tone={invalid ? 'danger' : 'brand'}
                data-invalid={invalid || undefined}
                title={typeof result === 'string' ? result : undefined}
                icon={invalid ? <AlertCircle width={12} height={12} /> : undefined}
                disabled={disabled}
                onRemove={disabled ? undefined : () => onChange(value.filter((x) => x !== v))}
                removeLabel={removeLabel ? removeLabel(v) : `Remove ${v}`}
                className="max-w-full"
                {...(editable && !disabled
                  ? {
                      tabIndex: 0,
                      onDoubleClick: () => startEdit(v),
                      onKeyDown: (e: React.KeyboardEvent<HTMLSpanElement>) => {
                        if (e.target !== e.currentTarget) return; // keys on the remove button are its own
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          startEdit(v);
                        } else if (e.key === 'Delete' || e.key === 'Backspace') {
                          e.preventDefault();
                          onChange(value.filter((x) => x !== v));
                          inputRef.current?.focus();
                        }
                      },
                    }
                  : {})}
              >
                {renderChip ? renderChip(v) : v}
              </Chip>
            );
          })}
          {/* ds-exception: chip input text box (bare input inside the field chrome) */}
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            role={hasSuggest ? 'combobox' : undefined}
            aria-autocomplete={hasSuggest ? 'list' : undefined}
            aria-expanded={hasSuggest ? popupOpen : undefined}
            aria-controls={hasSuggest && popupOpen ? listId : undefined}
            aria-activedescendant={popupOpen && active >= 0 ? optionId(listId, active) : undefined}
            aria-label={!label ? ariaLabel ?? placeholder : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={descId}
            aria-required={required || undefined}
            autoComplete="off"
            autoFocus={autoFocus}
            disabled={disabled}
            value={text}
            placeholder={value.length === 0 ? placeholder : undefined}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
              setActive(-1);
              onInputChange?.(e.target.value);
            }}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            onBlur={() => {
              commitText();
              setOpen(false);
            }}
            className={`min-w-[8rem] flex-1 bg-transparent py-1 text-sm pointer-coarse:text-base text-fg placeholder:text-fg-subtlest focus:outline-none disabled:cursor-not-allowed ${
              reached ? 'text-fg-subtle' : ''
            }`}
          />
        </div>
        {popupOpen && (
          <ListboxPopup
            id={listId}
            items={items}
            activeIndex={active}
            loading={loading}
            loadingText={loadingText}
            emptyText={showEmpty ? emptyText : undefined}
            query={typed}
            onSelect={pick}
            onHover={setActive}
            aria-label={label ?? ariaLabel}
          />
        )}
      </div>
      <FieldMessage id={descId} error={error} hint={hint} />
    </div>
  );
}

ChipInput.displayName = 'ChipInput';
