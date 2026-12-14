import React, { useState } from 'react';
import { Eye, EyeOff } from '../icons/icons';
import { Input, type InputProps } from './Input';
import { focusRing } from './focusRing';

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'trailingSlot'> {
  /** Accessible names of the toggle. English defaults; pass translations. */
  showLabel?: string;
  hideLabel?: string;
}

/*
 * PasswordInput: a password field with a visible show/hide control, so nobody has to guess
 * what they typed on a phone keyboard (a "Show passwords" checkbox elsewhere on the page is
 * easy to miss). The toggle is a real button: named, keyboard reachable, 32px (44px on touch).
 */
export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ showLabel = 'Show password', hideLabel = 'Hide password', autoComplete = 'current-password', ...props }, ref) => {
    const [shown, setShown] = useState(false);
    return (
      <Input
        ref={ref}
        {...props}
        type={shown ? 'text' : 'password'}
        autoComplete={autoComplete}
        trailingSlot={
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? hideLabel : showLabel}
            aria-pressed={shown}
            disabled={props.disabled}
            className={`inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-icon-subtle hover:bg-surface-neutral hover:text-icon transition-colors duration-150 ease-out motion-reduce:transition-none disabled:text-icon-disabled disabled:hover:bg-transparent ${focusRing}`}
          >
            {shown ? <EyeOff width={18} height={18} aria-hidden="true" /> : <Eye width={18} height={18} aria-hidden="true" />}
          </button>
        }
      />
    );
  },
);

PasswordInput.displayName = 'PasipotiPasswordInput';
