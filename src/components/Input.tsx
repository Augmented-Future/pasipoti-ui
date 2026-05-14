import * as React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ error, className = '', ...props }, ref) => (
    <input
      ref={ref}
      className={`h-10 w-full px-3 rounded-md border text-fg text-sm placeholder:text-fg-subtlest bg-surface-raised focus:outline-none focus:ring-2 focus:ring-action-primary/20 disabled:bg-surface-sunken disabled:text-fg-disabled ${
        error ? 'border-stroke-danger focus:border-stroke-danger' : 'border-stroke-input focus:border-stroke-focused'
      } ${className}`}
      {...props}
    />
  )
);
Input.displayName = 'PasipotiInput';
