import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  className?: string;
}

const baseClasses =
  'w-full h-10 px-3 rounded-md bg-surface-raised text-fg text-sm border placeholder:text-fg-subtlest focus:outline-none focus:ring-2 disabled:bg-surface-sunken disabled:text-fg-disabled disabled:cursor-not-allowed transition-colors duration-[150ms]';

const normalBorder = 'border-stroke-input focus:border-stroke-focused focus:ring-action-primary/20';

const errorBorder = 'border-stroke-danger focus:border-stroke-danger focus:ring-action-danger/20';

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = '', id, ...props }, ref) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    const inputClasses = [baseClasses, error ? errorBorder : normalBorder, className]
      .filter(Boolean)
      .join(' ');

    return (
      <div className="flex flex-col gap-1 w-full">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-fg leading-none">
            {label}
          </label>
        )}
        <input ref={ref} id={inputId} className={inputClasses} {...props} />
        {error && (
          <p className="text-xs text-fg-danger leading-none" role="alert">
            {error}
          </p>
        )}
        {!error && hint && <p className="text-xs text-fg-subtle leading-none">{hint}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
