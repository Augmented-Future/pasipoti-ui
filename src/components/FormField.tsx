import React, { useId } from 'react';

/** Strings for the required/optional marks. House rule: no asterisks. */
export interface FieldMarkProps {
  /** Shows "(required)" in red after the label. Wins over `optional`; never both. */
  required?: boolean;
  /** Shows "(optional)" in muted text after the label. */
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
}

/**
 * Class string for a field's outer wrapper. The wrapper is full width by default; when the caller
 * passes a width class (w-48, max-w-sm...) w-full steps aside so their width is not swallowed.
 */
export function fieldWrapperClasses(wrapperClassName = '', gap = 'gap-1'): string {
  const hasWidth = /(^|\s)(?:[\w-]+:)*(?:w|min-w|max-w|flex|basis|grow|shrink)-/.test(wrapperClassName);
  return ['flex flex-col min-w-0', gap, hasWidth ? '' : 'w-full', wrapperClassName].filter(Boolean).join(' ');
}

export function ErrorIcon() {
  return (
    /* mt aligns the 14px icon with the first 20px text line, so a wrapped message keeps it at the top */
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false" className="mt-[3px] shrink-0">
      <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" />
      <path d="M10 6v5M10 14h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export interface FieldLabelProps extends FieldMarkProps {
  htmlFor?: string;
  id?: string;
  children: React.ReactNode;
  className?: string;
}

/** Label with the (required) / (optional) mark. Shared by Input, Textarea, Select, FormField. */
export function FieldLabel({
  htmlFor,
  id,
  children,
  required,
  optional,
  requiredText = '(required)',
  optionalText = '(optional)',
  className = '',
}: FieldLabelProps) {
  return (
    <label htmlFor={htmlFor} id={id} className={`text-sm font-medium text-fg leading-5 break-words ${className}`.trim()}>
      {children}
      {required ? (
        <span className="ml-1 font-normal text-fg-danger">{requiredText}</span>
      ) : optional ? (
        <span className="ml-1 font-normal text-fg-subtle">{optionalText}</span>
      ) : null}
    </label>
  );
}

export interface FieldMessageProps {
  id?: string;
  error?: string;
  hint?: string;
}

/** Error (icon + role=alert) or hint line. Error replaces hint. */
export function FieldMessage({ id, error, hint }: FieldMessageProps) {
  if (error) {
    return (
      <p id={id} className="flex items-start gap-1 text-sm text-fg-danger" role="alert">
        <ErrorIcon />
        <span className="min-w-0 break-words">{error}</span>
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="text-sm text-fg-subtle break-words">
        {hint}
      </p>
    );
  }
  return null;
}

export interface FormFieldRenderProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  required?: boolean;
}

export interface FormFieldProps extends FieldMarkProps {
  label: string;
  hint?: string;
  error?: string;
  /** Id for the control; generated when omitted. */
  id?: string;
  className?: string;
  /** Either a render function (receives id/aria props to spread on the control) or plain children. */
  children: React.ReactNode | ((props: FormFieldRenderProps) => React.ReactNode);
}

/**
 * Wraps any control with label, hint, error and the required/optional mark.
 * Use the render-prop form to wire label/aria automatically:
 * `<FormField label="Name" required>{(p) => <input {...p} />}</FormField>`
 */
export function FormField({
  label,
  hint,
  error,
  id,
  className = '',
  required,
  optional,
  requiredText,
  optionalText,
  children,
}: FormFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const descId = error || hint ? `${fieldId}-desc` : undefined;
  const showOptional = optional && !required;
  const controlProps: FormFieldRenderProps = {
    id: fieldId,
    'aria-describedby': descId,
    'aria-invalid': error ? true : undefined,
    required: required || undefined,
  };
  return (
    <div className={fieldWrapperClasses(className)}>
      <FieldLabel
        htmlFor={fieldId}
        required={required}
        optional={showOptional}
        requiredText={requiredText}
        optionalText={optionalText}
      >
        {label}
      </FieldLabel>
      {typeof children === 'function' ? children(controlProps) : children}
      <FieldMessage id={descId} error={error} hint={hint} />
    </div>
  );
}

FormField.displayName = 'FormField';
