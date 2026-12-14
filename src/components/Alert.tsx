import * as React from 'react';
import { focusRing } from './focusRing';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  variant?: AlertVariant;
  /** Alias of `variant`, so an inline notice reads `<Alert tone="warning" title="..." action={...}>`. `variant` wins if both are set. */
  tone?: AlertVariant;
  title?: string;
  children?: React.ReactNode;
  onDismiss?: () => void;
  /** Optional action (usually a Button or link) shown under the message. */
  action?: React.ReactNode;
  dismissLabel?: string;
  className?: string;
}

/** One visual language for Alert, Toast and form errors. */
export const TONE_STYLES: Record<AlertVariant, { surface: string; icon: string; border: string }> = {
  info:    { surface: 'bg-surface-info-subtle',    icon: 'text-fg-brand',   border: 'border-stroke-brand' },
  success: { surface: 'bg-surface-success-subtle', icon: 'text-fg-success', border: 'border-stroke-success' },
  warning: { surface: 'bg-surface-warning-subtle', icon: 'text-fg-warning', border: 'border-stroke-warning' },
  danger:  { surface: 'bg-surface-danger-subtle',  icon: 'text-fg-danger',  border: 'border-stroke-danger' },
};

const PATHS: Record<AlertVariant, React.ReactNode> = {
  info: (<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>),
  success: (<><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></>),
  warning: (<><path d="M12 3l10 18H2L12 3z" /><path d="M12 10v5M12 18h.01" /></>),
  danger: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" /></>),
};

export const ToneIcon: React.FC<{ tone: AlertVariant; className?: string }> = ({ tone, className = '' }) => (
  <svg
    width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    className={`shrink-0 ${TONE_STYLES[tone].icon} ${className}`}
  >
    {PATHS[tone]}
  </svg>
);

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ variant: variantProp, tone, title, children, onDismiss, action, dismissLabel = 'Dismiss', className = '' }, ref) => {
    const variant: AlertVariant = variantProp ?? tone ?? 'info';
    const t = TONE_STYLES[variant];
    return (
      <div
        ref={ref}
        role={variant === 'danger' || variant === 'warning' ? 'alert' : 'status'}
        className={`flex gap-3 min-w-0 rounded-md border px-4 py-3 text-fg ${t.surface} ${t.border} ${className}`}
      >
        <ToneIcon tone={variant} className="mt-0.5" />
        <div className="min-w-0 flex-1 break-words">
          {title && <p className="text-sm font-semibold">{title}</p>}
          {children && <div className="text-sm text-fg">{children}</div>}
          {action && <div className="mt-2 flex flex-wrap gap-2">{action}</div>}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={dismissLabel}
            className={`-my-1 -mr-2 inline-flex h-10 w-10 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 items-center justify-center rounded-md text-fg-subtle hover:bg-surface-neutral hover:text-fg active:bg-surface-selected-subtle transition-colors duration-150 motion-reduce:transition-none ${focusRing}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>
    );
  },
);

Alert.displayName = 'PasipotiAlert';
