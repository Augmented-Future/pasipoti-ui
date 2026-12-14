import React, { createContext, useContext, useId, useRef } from 'react';
import { focusRing } from './focusRing';
import { ErrorIcon } from './FormField';

interface RadioGroupContextValue {
  name: string;
  value: string | undefined;
  onSelect: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Required inside a RadioGroup; identifies the option. */
  value?: string;
  label?: React.ReactNode;
  description?: string;
  /** `card` is a big bordered option (quiz answers, plans, avatars): the whole card is the tap target and the selected card is obviously selected. */
  variant?: 'default' | 'card';
  className?: string;
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ label, description, variant = 'default', className = '', id, disabled, value, onChange, checked, name, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const descId = description ? `${inputId}-desc` : undefined;
    const group = useContext(RadioGroupContext);
    const isDisabled = disabled ?? group?.disabled;
    const isChecked = group ? group.value === value : checked;
    const circle = [
      // The dot grows out of the ring (border-width 1px -> 6px): the choice "lands", 150ms, ease-out.
      'peer h-5 w-5 pointer-coarse:h-6 pointer-coarse:w-6 shrink-0 appearance-none rounded-pill border bg-surface-raised transition-[border-width,border-color,background-color] duration-150 ease-out motion-reduce:transition-none',
      'hover:border-fg-subtle active:bg-surface-neutral',
      'checked:border-action-primary checked:border-[6px] checked:hover:border-action-primary-hover',
      group?.invalid ? 'border-stroke-danger hover:border-stroke-danger checked:border-stroke-danger' : 'border-stroke-input',
      'disabled:bg-surface-sunken disabled:border-stroke disabled:hover:border-stroke disabled:checked:border-stroke-disabled disabled:cursor-not-allowed',
      focusRing,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <label
        htmlFor={inputId}
        className={
          variant === 'card'
            ? `flex min-w-0 items-start gap-3 rounded-lg border p-4 pointer-coarse:p-5 transition-colors duration-150 ease-out motion-reduce:transition-none ${
                isDisabled
                  ? 'cursor-not-allowed border-stroke bg-surface-sunken'
                  : 'cursor-pointer border-stroke-input hover:bg-surface-neutral has-[:checked]:border-action-primary has-[:checked]:bg-surface-selected-subtle has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-stroke-focused has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-surface'
              }`
            : `flex min-w-0 items-start gap-3 min-h-10 pointer-coarse:min-h-12 py-2.5 ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`
        }
      >
        <input
          ref={ref}
          id={inputId}
          type="radio"
          name={group?.name ?? name}
          value={value}
          disabled={isDisabled}
          checked={isChecked}
          aria-describedby={descId}
          onChange={(e) => {
            group?.onSelect(e.target.value);
            onChange?.(e);
          }}
          className={circle}
          {...props}
        />
        {(label || description) && (
          <span className="flex min-w-0 flex-col gap-0.5">
            {label && (
              <span className={`break-words text-sm font-medium leading-5 pointer-coarse:leading-6 ${isDisabled ? 'text-fg-disabled' : 'text-fg'}`}>{label}</span>
            )}
            {description && (
              <span id={descId} className={`break-words text-sm leading-5 ${isDisabled ? 'text-fg-disabled' : 'text-fg-subtle'}`}>
                {description}
              </span>
            )}
          </span>
        )}
      </label>
    );
  },
);

Radio.displayName = 'Radio';

export interface RadioGroupProps {
  /** Group name (shared by the radios). Generated when omitted. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Visible legend; also the accessible name. */
  label?: string;
  /** Accessible name when there is no visible label. */
  'aria-label'?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  disabled?: boolean;
  orientation?: 'vertical' | 'horizontal';
  className?: string;
  children: React.ReactNode;
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      name,
      value,
      defaultValue,
      onChange,
      label,
      'aria-label': ariaLabel,
      hint,
      error,
      required,
      optional,
      requiredText = '(required)',
      optionalText = '(optional)',
      disabled,
      orientation = 'vertical',
      className = '',
      children,
    },
    ref,
  ) => {
    const autoId = useId();
    const groupName = name ?? autoId;
    const labelId = `${groupName}-label`;
    const descId = error || hint ? `${groupName}-desc` : undefined;
    const [inner, setInner] = React.useState(defaultValue);
    const current = value !== undefined ? value : inner;
    const wrap = useRef<HTMLDivElement | null>(null);

    const select = (v: string) => {
      if (value === undefined) setInner(v);
      onChange?.(v);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(e.key)) return;
      const radios = Array.from(wrap.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]:not(:disabled)') ?? []);
      if (!radios.length) return;
      e.preventDefault();
      const idx = radios.findIndex((r) => r === document.activeElement);
      let next = idx;
      if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = radios.length - 1;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (idx + 1 + radios.length) % radios.length;
      else next = (idx - 1 + radios.length) % radios.length;
      radios[next].focus();
      select(radios[next].value);
    };

    return (
      <div
        ref={(node) => {
          wrap.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        role="radiogroup"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={descId}
        aria-invalid={error ? true : undefined}
        aria-required={required || undefined}
        onKeyDown={onKeyDown}
        className={`flex flex-col gap-1 ${className}`.trim()}
      >
        {label && (
          <span id={labelId} className="break-words text-sm font-medium text-fg leading-5">
            {label}
            {required ? (
              <span className="ml-1 font-normal text-fg-danger">{requiredText}</span>
            ) : optional ? (
              <span className="ml-1 font-normal text-fg-subtle">{optionalText}</span>
            ) : null}
          </span>
        )}
        <RadioGroupContext.Provider
          value={{ name: groupName, value: current, onSelect: select, disabled, invalid: !!error }}
        >
          <div className={orientation === 'horizontal' ? 'flex flex-row flex-wrap gap-x-6' : 'flex flex-col'}>{children}</div>
        </RadioGroupContext.Provider>
        {error ? (
          <p id={descId} role="alert" className="flex items-start gap-1 text-sm text-fg-danger">
            <ErrorIcon />
            <span className="min-w-0 break-words">{error}</span>
          </p>
        ) : hint ? (
          <p id={descId} className="break-words text-sm text-fg-subtle">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

RadioGroup.displayName = 'RadioGroup';
