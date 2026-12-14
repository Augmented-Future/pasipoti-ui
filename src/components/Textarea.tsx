import React, { useId, useState } from 'react';
import { fieldFocus, fieldFocusError, fieldHover, fieldTransition } from './focusRing';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  /** `md` (default) or `sm` compact text. Height comes from `rows`. */
  textareaSize?: 'sm' | 'md';
  /** Show "n / maxLength" under the field. Needs `maxLength`. */
  showCount?: boolean;
  /** Format the counter. Default `${count} / ${max}`. */
  counterText?: (count: number, max: number) => string;
  /** Class for the outer wrapper (width, margin). The wrapper is full width unless this sets a width. */
  wrapperClassName?: string;
  /** Class for the textarea itself. */
  className?: string;
}

const baseClasses =
  `w-full min-w-0 px-3 rounded-md bg-surface-raised text-fg border placeholder:text-fg-subtlest disabled:bg-surface-sunken disabled:text-fg-disabled disabled:cursor-not-allowed disabled:hover:border-stroke-input resize-y pointer-coarse:text-base ${fieldTransition}`;
const sizeClasses = { sm: 'py-1.5 text-sm leading-5 pointer-coarse:py-2.5', md: 'py-2 text-sm leading-5 pointer-coarse:py-3' } as const;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      hint,
      optional,
      requiredText,
      optionalText,
      textareaSize = 'md',
      showCount,
      counterText = (c, m) => `${c} / ${m}`,
      className = '',
      wrapperClassName = '',
      id,
      required,
      rows = 4,
      maxLength,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const descId = error || hint ? `${fieldId}-desc` : undefined;
    const [inner, setInner] = useState(String(defaultValue ?? ''));
    const count = value !== undefined ? String(value).length : inner.length;
    const counting = showCount && maxLength !== undefined;
    const counterId = counting ? `${fieldId}-count` : undefined;
    const describedBy = [descId, counterId].filter(Boolean).join(' ') || undefined;

    const classes = [
      baseClasses,
      sizeClasses[textareaSize],
      error ? `border-stroke-danger ${fieldFocusError}` : `border-stroke-input ${fieldHover} ${fieldFocus}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={fieldWrapperClasses(wrapperClassName)}>
        {label && (
          <FieldLabel
            htmlFor={fieldId}
            required={required}
            optional={optional && !required}
            requiredText={requiredText}
            optionalText={optionalText}
          >
            {label}
          </FieldLabel>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          required={required}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          onChange={(e) => {
            setInner(e.target.value);
            onChange?.(e);
          }}
          aria-label={!label ? props.placeholder ?? props.title : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={classes}
          {...props}
        />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <FieldMessage id={descId} error={error} hint={hint} />
          </div>
          {counting && (
            <span
              id={counterId}
              className={`shrink-0 text-sm leading-5 tabular-nums ${
                (maxLength as number) > 0 && count >= (maxLength as number)
                  ? 'font-medium text-fg-danger'
                  : (maxLength as number) > 0 && count >= (maxLength as number) * 0.9
                    ? 'text-fg-warning'
                    : 'text-fg-subtle'
              }`}
            >
              {counterText(count, maxLength as number)}
            </span>
          )}
        </div>
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
