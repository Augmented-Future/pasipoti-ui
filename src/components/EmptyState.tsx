import * as React from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle, AlertTriangle, Bell, CheckCircle2, Clock, FileText, Inbox, Lock, Mail, Search, Users, Wallet } from '../icons/icons';
import { focusRing } from './focusRing';
import { transition } from './motion';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

export interface EmptyStateProps {
  /** A Material Symbols icon name, or any node (an SVG, an image). Sits inside the Pasipoti quarter-disc art. */
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: EmptyStateAction;
  /** Any extra action elements (a `FileButton`, a link Button) shown after `action`/`secondaryAction`. */
  actions?: React.ReactNode;
  secondaryAction?: EmptyStateAction;
  /** Draw the quarter-disc art behind the icon. Default true. Turn off for tight places. */
  art?: boolean;
  className?: string;
}

/*
 * The Pasipoti state art: two quarter discs, the geometry the P in the logo is cut from
 * (navy bottom-left, yellow top-right), with the state's own icon on a white disc between them.
 * It is the one drawn detail in empty and error moments, so a blank list or a failure feels
 * like it belongs to Pasipoti and not to a UI kit. Brand colours only; `tone="danger"` swaps
 * the navy disc for the danger colour so a failure is told by shape and words, not colour alone.
 */
/*
 * EmptyState's `icon` used to take a Material Symbols name. That font is not loaded by the kit, so names are mapped to the kit's own
 * SVG icons (unknown names fall back to a neutral inbox). Pass an icon element for anything else.
 */
const NAMED_ICONS: Record<string, LucideIcon> = {
  inbox: Inbox, search: Search, description: FileText, article: FileText, folder_open: FileText, check_circle: CheckCircle2,
  error: AlertCircle, warning: AlertTriangle, lock: Lock, group: Users, people: Users, mail: Mail, email: Mail,
  payments: Wallet, account_balance_wallet: Wallet, schedule: Clock, notifications: Bell,
};
const namedIcon = (name: string) => {
  const Cmp = NAMED_ICONS[name] ?? Inbox;
  return <Cmp width={32} height={32} aria-hidden="true" />;
};

export const StateArt: React.FC<{ icon?: React.ReactNode; tone?: 'brand' | 'danger'; className?: string }> = ({
  icon,
  tone = 'brand',
  className = '',
}) => {
  const iconNode =
    typeof icon === 'string' ? namedIcon(icon) : icon;
  return (
    <span aria-hidden="true" className={['relative mx-auto mb-5 block h-24 w-24', className].filter(Boolean).join(' ')} data-state-art="">
      <svg viewBox="0 0 96 96" className="absolute inset-0 h-full w-full" focusable="false">
        <path d="M6 90 V46 A44 44 0 0 1 50 90 Z" className={tone === 'danger' ? 'fill-action-danger' : 'fill-surface-brand'} />
        <path d="M90 6 V46 A40 40 0 0 1 50 6 Z" className="fill-surface-accent" />
        <circle cx="48" cy="48" r="23" className="fill-surface-raised stroke-stroke-bold" strokeWidth="1.5" />
      </svg>
      {iconNode && (
        <span className={`absolute inset-0 flex items-center justify-center ${tone === 'danger' ? 'text-fg-danger' : 'text-fg-brand'}`}>
          {iconNode}
        </span>
      )}
    </span>
  );
};
StateArt.displayName = 'PasipotiStateArt';

export const stateButtonBase = `inline-flex items-center justify-center h-10 pointer-coarse:h-11 px-4 rounded-md text-sm font-medium ${transition} ${focusRing}`;
export const statePrimaryBtn = `${stateButtonBase} bg-action-primary text-action-on-primary hover:bg-action-primary-hover`;
export const stateSecondaryBtn = `${stateButtonBase} border border-stroke-brand text-fg-brand hover:bg-surface-selected-subtle`;

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  secondaryAction,
  actions,
  art = true,
  className = '',
}) => (
  <div className={['py-12 px-4 text-center sm:py-16', className].filter(Boolean).join(' ')}>
    {icon !== undefined && icon !== null && icon !== false &&
      (art ? (
        <StateArt icon={icon} />
      ) : (
        <span aria-hidden="true" className="mb-4 block text-fg-brand">
          {typeof icon === 'string' ? namedIcon(icon) : icon}
        </span>
      ))}
    <p className="mx-auto max-w-md text-h4 text-fg mb-1 break-words text-balance">{title}</p>
    {description && <p className="mx-auto max-w-md text-small text-fg-subtle mb-5 break-words">{description}</p>}
    {(action || secondaryAction || actions) && (
      <div className="flex flex-wrap items-center justify-center gap-2">
        {action && (
          <button type="button" onClick={action.onClick} className={statePrimaryBtn}>
            {action.label}
          </button>
        )}
        {secondaryAction && (
          <button type="button" onClick={secondaryAction.onClick} className={stateSecondaryBtn}>
            {secondaryAction.label}
          </button>
        )}
        {actions}
      </div>
    )}
  </div>
);

EmptyState.displayName = 'PasipotiEmptyState';
