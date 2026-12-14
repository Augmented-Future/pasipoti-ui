import React, { useId } from 'react';
import { fieldFocus, fieldFocusError, fieldHover, fieldTransition } from './focusRing';
import { FieldLabel, FieldMessage, fieldWrapperClasses } from './FormField';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  /** Marks the label "(optional)" in muted text. Ignored when `required`. */
  optional?: boolean;
  /** Text for the required mark. Default "(required)". */
  requiredText?: string;
  /** Text for the optional mark. Default "(optional)". */
  optionalText?: string;
  /** `md` = 40px (default), `sm` = 32px compact (dense tables, toolbars). */
  inputSize?: 'sm' | 'md';
  /** Icon shown inside the field, before the text (16px, muted, turns brand blue on focus). Decorative: the label names the field. */
  leadingIcon?: React.ReactNode;
  /** Interactive control inside the field, after the text (a show/hide button, a clear button). Keep it to a 32px control; it gets its own focus ring and tap area. */
  trailingSlot?: React.ReactNode;
  /** Class for the outer wrapper (width, margin). The wrapper is full width unless this sets a width. */
  wrapperClassName?: string;
  /** Class for the field itself. */
  className?: string;
}

const baseClasses =
  `w-full min-w-0 rounded-md bg-surface-raised text-fg text-sm pointer-coarse:text-base border placeholder:text-fg-subtlest placeholder:opacity-100 [&[type=number]]:tabular-nums [&[type=tel]]:tabular-nums disabled:bg-surface-sunken disabled:text-fg-disabled disabled:cursor-not-allowed disabled:hover:border-stroke-input ${fieldTransition}`;

const sizeClasses = { sm: 'h-8 pointer-coarse:h-10', md: 'h-10 pointer-coarse:h-12' } as const;

const normalBorder = `border-stroke-input ${fieldHover} ${fieldFocus}`;

const errorBorder = `border-stroke-danger ${fieldFocusError}`;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { label, error, hint, optional, requiredText, optionalText, inputSize = 'md', className = '', wrapperClassName = '', leadingIcon, trailingSlot, id, required, ...props },
    ref,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const descId = error || hint ? `${inputId}-desc` : undefined;

    const inputClasses = [baseClasses, leadingIcon ? 'pl-9' : 'pl-3', trailingSlot ? 'pr-12 pointer-coarse:pr-14' : 'pr-3', sizeClasses[inputSize], error ? errorBorder : normalBorder, className]
      .filter(Boolean)
      .join(' ');

    const field = (
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-label={!label ? props.placeholder ?? props.title : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={descId}
            className={inputClasses}
            {...props}
          />
    );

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
        {leadingIcon || trailingSlot ? (
          <div className="group relative w-full">
            {leadingIcon && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center transition-colors duration-150 ease-out motion-reduce:transition-none [&>svg]:h-4 [&>svg]:w-4 ${props.disabled ? 'text-icon-disabled' : 'text-icon-subtle group-focus-within:text-icon-brand'}`}
              >
                {leadingIcon}
              </span>
            )}
            {field}
            {trailingSlot && <span className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">{trailingSlot}</span>}
          </div>
        ) : (
          field
        )}
        <FieldMessage id={descId} error={error} hint={hint} />
      </div>
    );
  },
);

Input.displayName = 'Input';
