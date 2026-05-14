import * as React from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  placeholder,
  disabled,
  className = '',
}) => (
  <select
    value={value ?? ''}
    disabled={disabled}
    onChange={(e) => onChange?.(e.target.value)}
    className={`h-10 w-full px-3 rounded-md border border-stroke-input bg-surface-raised text-fg text-sm focus:outline-none focus:border-stroke-focused focus:ring-2 focus:ring-action-primary/20 disabled:bg-surface-sunken disabled:text-fg-disabled ${className}`}
  >
    {placeholder && (
      <option value="" disabled>
        {placeholder}
      </option>
    )}
    {options.map((opt) => (
      <option key={opt.value} value={opt.value}>
        {opt.label}
      </option>
    ))}
  </select>
);

Select.displayName = 'PasipotiSelect';
