import * as React from 'react';
import { focusRing } from './focusRing';
import { StateArt, statePrimaryBtn, stateSecondaryBtn } from './EmptyState';

export type ErrorStateVariant = 'error' | 'forbidden' | 'not-found' | 'server' | 'offline';

export interface ErrorStateAction {
  label: string;
  onClick: () => void;
}

export interface ErrorStateProps {
  variant?: ErrorStateVariant;
  /** Overrides the variant's default title. */
  title?: string;
  /** Overrides the variant's default message. */
  message?: string;
  /** Material Symbols icon name or a node; overrides the variant icon. */
  icon?: React.ReactNode;
  /** Primary action, usually "Try again". */
  retry?: ErrorStateAction;
  secondaryAction?: ErrorStateAction;
  /** Technical detail shown inside a collapsed <details>. */
  detail?: string;
  detailLabel?: string;
  className?: string;
}

/* Plain, kind, and always say what to do next. Never blame the person, never apologise. */
export const errorStateDefaults: Record<ErrorStateVariant, { icon: string; title: string; message: string }> = {
  error: {
    icon: 'sync_problem',
    title: "We couldn't load this",
    message: 'Check your connection and try again. If it keeps happening, tell your teacher or contact support.',
  },
  forbidden: {
    icon: 'lock',
    title: "You don't have access to this",
    message: 'Ask the person who manages your account to give you access, or sign in with a different account.',
  },
  'not-found': {
    icon: 'search_off',
    title: "We can't find that page",
    message: 'The link may be old or mistyped. Go back, or start again from the home page.',
  },
  server: {
    icon: 'build',
    title: 'We hit a problem on our side',
    message: 'Your work is safe. Wait a minute, then try again.',
  },
  offline: {
    icon: 'cloud_off',
    title: "You're offline",
    message: "You're offline. Your work is saved here and will sync when you're back.",
  },
};

export const ErrorState: React.FC<ErrorStateProps> = ({
  variant = 'error',
  title,
  message,
  icon,
  retry,
  secondaryAction,
  detail,
  detailLabel = 'Technical details',
  className = '',
}) => {
  const d = errorStateDefaults[variant];
  // Offline is a condition, not a failure: announce politely. Not-found and forbidden are not
  // emergencies either, so only real failures (error, server) wear the danger colour.
  const offline = variant === 'offline';
  const danger = variant === 'error' || variant === 'server';
  return (
    <div
      role={offline ? 'status' : 'alert'}
      data-variant={variant}
      className={['py-12 px-4 text-center sm:py-16', className].filter(Boolean).join(' ')}
    >
      <StateArt icon={icon ?? d.icon} tone={danger ? 'danger' : 'brand'} />
      <p className="mx-auto max-w-md text-h4 text-fg mb-1 break-words text-balance">{title ?? d.title}</p>
      <p className="mx-auto max-w-md text-small text-fg-subtle mb-5 break-words">{message ?? d.message}</p>
      {(retry || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {retry && (
            <button type="button" onClick={retry.onClick} className={statePrimaryBtn}>
              {retry.label}
            </button>
          )}
          {secondaryAction && (
            <button type="button" onClick={secondaryAction.onClick} className={stateSecondaryBtn}>
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
      {detail && (
        <details className="mt-6 mx-auto max-w-md text-left">
          <summary className={`min-h-6 pointer-coarse:min-h-11 flex items-center text-small text-fg-subtle cursor-pointer rounded-sm ${focusRing}`}>
            {detailLabel}
          </summary>
          <pre className="mt-2 p-3 rounded-md bg-surface-sunken text-small text-fg-subtle whitespace-pre-wrap break-words">
            {detail}
          </pre>
        </details>
      )}
    </div>
  );
};

ErrorState.displayName = 'PasipotiErrorState';
