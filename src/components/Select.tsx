import * as React from 'react';
import { fieldFocus, fieldFocusError, fieldHover, fieldTransition } from './focusRing';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';
import { Combobox } from './Combobox';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Puts the option under a group heading (native optgroup). Options with the same group are gathered together. */
  group?: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  /** Hint shown while nothing is chosen. It is not a choice: it cannot be picked again. */
  placeholder?: string;
  /**
   * Adds a real, pickable option with value '' (for example "Any grade" or "None"), first in the list.
   * Wins over `placeholder` when both are given.
   */
  emptyLabel?: string;
  /** Tooltip for the whole field (shown on hover; useful when a long choice is cut off). */
  title?: string;
  /** Class for the outer wrapper (width, margin). The wrapper is full width unless this sets a width. */
  wrapperClassName?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
  label?: string;
  error?: string;
  hint?: string;
  /** Required: label gets "(required)" in red and the native select is required. */
  required?: boolean;
  /** Label gets "(optional)" in muted text. Ignored when `required`. */
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  /**
   * Colours the closed field to show a state in words and colour together (for example Draft or Published).
   * Leave it out for an ordinary form field. The text is always the label, so colour is never the only cue.
   */
  tone?: SelectTone;
  /** `md` = 40px (default), `sm` = 32px. */
  selectSize?: 'sm' | 'md';
  /** Focus the field when the page or dialog opens. */
  autoFocus?: boolean;
  /**
   * Type to filter the options (a combobox with a listbox, for long lists like countries or schools). Arrow keys move,
   * Enter picks, Escape closes. Option groups are shown flat in this mode. With it, `ref` points at the text input.
   */
  searchable?: boolean;
  /** Searchable only: shown when the typed text matches nothing. Default "No results". */
  noResultsText?: string;
  /** Accessible name when no visible label exists. Falls back to the placeholder. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-required'?: boolean | 'true' | 'false';
}

export type SelectTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger';

const toneClasses: Record<SelectTone, string> = {
  neutral: 'bg-surface-neutral text-fg border-stroke-input',
  success: 'bg-surface-success-subtle text-fg-success border-stroke-success',
  info: 'bg-surface-info-subtle text-fg-info border-stroke-brand',
  warning: 'bg-surface-warning-subtle text-fg-warning border-stroke-warning',
  danger: 'bg-surface-danger-subtle text-fg-danger border-stroke-danger',
};

const sizeClasses = { sm: 'h-8 pointer-coarse:h-10', md: 'h-10 pointer-coarse:h-12' } as const;

const baseClasses =
  `w-full min-w-0 appearance-none truncate pl-3 pr-9 rounded-md border text-sm pointer-coarse:text-base disabled:bg-surface-sunken disabled:text-fg-disabled disabled:cursor-not-allowed disabled:hover:border-stroke-input ${fieldTransition}`;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      options,
      value,
      onChange,
      placeholder,
      emptyLabel,
      title,
      wrapperClassName = '',
      disabled,
      className = '',
      id,
      name,
      label,
      error,
      hint,
      required,
      optional,
      requiredText,
      optionalText,
      selectSize = 'md',
      tone,
      autoFocus,
      searchable = false,
      noResultsText = 'No results',
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'aria-required': ariaRequired,
    },
    ref,
  ) => {
    const autoId = React.useId();
    const selectId = id ?? autoId;
    const descId = error || hint ? `${selectId}-desc` : undefined;
    const describedBy = [ariaDescribedBy, descId].filter(Boolean).join(' ') || undefined;

    if (searchable) {
      const items = [...(emptyLabel ? [{ value: '', label: emptyLabel }] : []), ...options.map(({ value: v, label: l, disabled: d }) => ({ value: v, label: l, disabled: d }))];
      return (
        <>
          <Combobox
            ref={ref as unknown as React.Ref<HTMLInputElement>}
            id={selectId}
            options={items}
            value={value === undefined || (value === '' && !emptyLabel) ? null : value}
            onChange={(v) => onChange?.(v ?? '')}
            placeholder={placeholder}
            title={title}
            label={label}
            error={error}
            hint={hint}
            required={required}
            optional={optional}
            requiredText={requiredText}
            optionalText={optionalText}
            disabled={disabled}
            autoFocus={autoFocus}
            emptyText={noResultsText}
            inputSize={selectSize}
            wrapperClassName={wrapperClassName}
            className={className}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
          />
          {name && <input type="hidden" name={name} value={value ?? ''} />}
        </>
      );
    }
    const classes = [
      baseClasses,
      sizeClasses[selectSize],
      error ? `border-stroke-danger ${fieldFocusError}` : `${tone ? '' : 'border-stroke-input'} ${fieldHover} ${fieldFocus}`,
      tone ? toneClasses[tone] : 'bg-surface-raised',
      // Only a bare placeholder reads as "nothing chosen yet"; an emptyLabel is a real answer.
      tone ? '' : !emptyLabel && placeholder && (value ?? '') === '' ? 'text-fg-subtle' : 'text-fg',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Gather options under their group heading, keeping first-seen order; ungrouped ones stay in place.
    const segments: Array<{ group?: string; items: SelectOption[] }> = [];
    for (const opt of options) {
      if (!opt.group) segments.push({ items: [opt] });
      else {
        const found = segments.find((seg) => seg.group === opt.group);
        if (found) found.items.push(opt);
        else segments.push({ group: opt.group, items: [opt] });
      }
    }
    const renderOption = (opt: SelectOption) => (
      <option key={opt.value} value={opt.value} disabled={opt.disabled}>
        {opt.label}
      </option>
    );

    return (
      <div className={fieldWrapperClasses(wrapperClassName)}>
        {label && (
          <FieldLabel
            htmlFor={selectId}
            required={required}
            optional={optional && !required}
            requiredText={requiredText}
            optionalText={optionalText}
          >
            {label}
          </FieldLabel>
        )}
        <div className="relative w-full">
          <select
            ref={ref}
            id={selectId}
            name={name}
            required={required}
            autoFocus={autoFocus}
            title={title}
            aria-required={ariaRequired ?? (required || undefined)}
            aria-label={label ? undefined : ariaLabel ?? (ariaLabelledBy ? undefined : placeholder ?? emptyLabel)}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            value={value ?? ''}
            disabled={disabled}
            onChange={(e) => onChange?.(e.target.value)}
            className={classes}
          >
            {emptyLabel ? (
              <option value="">{emptyLabel}</option>
            ) : (
              placeholder && (
                <option value="" disabled>
                  {placeholder}
                </option>
              )
            )}
            {segments.map((seg, i) =>
              seg.group ? (
                <optgroup key={`g-${seg.group}-${i}`} label={seg.group}>
                  {seg.items.map(renderOption)}
                </optgroup>
              ) : (
                renderOption(seg.items[0])
              ),
            )}
          </select>
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            focusable="false"
            className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${disabled ? 'text-icon-disabled' : 'text-icon-subtle'}`}
          >
            <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <FieldMessage id={descId} error={error} hint={hint} />
      </div>
    );
  },
);

Select.displayName = 'PasipotiSelect';
