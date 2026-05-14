import * as React from 'react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
}

interface AlertConfig {
  surface: string;
  icon: string;
}

const VARIANT_CONFIG: Record<AlertVariant, AlertConfig> = {
  info:    { surface: 'bg-surface-info-subtle text-fg-brand',    icon: 'info' },
  success: { surface: 'bg-surface-success-subtle text-fg-success', icon: 'check_circle' },
  warning: { surface: 'bg-surface-warning-subtle text-fg-warning', icon: 'warning' },
  danger:  { surface: 'bg-surface-danger-subtle text-fg-danger',  icon: 'error' },
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  onDismiss,
}) => {
  const { surface, icon } = VARIANT_CONFIG[variant];

  return (
    <div className={`flex gap-3 rounded-md px-4 py-3 ${surface}`} role="alert">
      <span className="material-symbols-outlined text-xl shrink-0 mt-0.5">{icon}</span>
      <div className="flex-1 min-w-0">
        {title && <p className="text-sm font-medium mb-0.5">{title}</p>}
        <div className="text-sm">{children}</div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="shrink-0 text-xl leading-none opacity-60 hover:opacity-100 transition-opacity"
          aria-label="Dismiss"
        >
          ×
        </button>
      )}
    </div>
  );
};

Alert.displayName = 'PasipotiAlert';
