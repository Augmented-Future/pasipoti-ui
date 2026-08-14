import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}

/*
 * Unified from three near-identical per-app implementations
 * (pasipoti-creators, pasipoti-tutor-web, coucouLearnUsersWebFront) that
 * had converged independently on the same variant/size taxonomy — this is
 * that taxonomy, now the single source instead of three copies.
 *
 * No font-size on the base class. `text-sm` there used to silently beat
 * the size classes (same specificity, Tailwind's own ordering picked the
 * winner) so `size="lg"` rendered 14px text in a 48px button — every size
 * sets its own type below instead.
 */
const baseClasses =
  'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-[150ms] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stroke-focused/30';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-action-primary text-action-on-primary hover:bg-action-primary-hover rounded-md',
  secondary: 'bg-transparent border border-stroke-brand text-fg-brand hover:bg-surface-selected-subtle rounded-md',
  ghost: 'bg-transparent text-fg hover:bg-surface-neutral rounded-md',
  danger: 'bg-action-danger text-action-on-danger hover:bg-action-danger-hover rounded-md',
  accent: 'bg-action-accent text-action-on-accent hover:bg-action-accent-hover rounded-md',
};

/*
 * `lg` is the hero-CTA size the design system carves out an exception for.
 * Preply's equivalent is 56px tall at 18px semibold — a primary action
 * that size is a big part of why a benchmark reads as a product rather
 * than a template, so `lg` matches its type even though height stays at
 * the sanctioned 48px.
 */
const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-lg font-semibold',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', isLoading = false, leftIcon, rightIcon, className = '', children, disabled, ...props },
    ref,
  ) => {
    const classes = [baseClasses, variantClasses[variant], sizeClasses[size], className]
      .filter(Boolean)
      .join(' ');

    return (
      <button ref={ref} className={classes} disabled={disabled || isLoading} {...props}>
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            {children}
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';
