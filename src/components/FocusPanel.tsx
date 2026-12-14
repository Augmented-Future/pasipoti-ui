import React from 'react';

export type FocusTone = 'brand' | 'danger' | 'warning';

export interface FocusPanelProps {
  tone: FocusTone;
  /** A 20px icon (decorative). */
  icon?: React.ReactNode;
  /** Screen-reader name for the region. */
  label: string;
  /** The one action: pass a `<Button>` (or `<Button asChild><Link/></Button>`). */
  action: React.ReactNode;
  className?: string;
  /** The single most important sentence on the page. */
  children: React.ReactNode;
}

const SURFACE: Record<FocusTone, string> = {
  danger: 'border-stroke-danger bg-surface-danger-subtle text-fg',
  warning: 'border-stroke-warning bg-surface-warning-subtle text-fg',
  brand: 'border-transparent bg-surface-brand text-fg-inverse',
};
const ICON: Record<FocusTone, string> = { danger: 'text-fg-danger', warning: 'text-fg-warning', brand: 'text-fg-inverse' };

/*
 * The ONE focus surface of a page: the most important thing, in a sentence, with its action.
 * danger = overdue money, warning = expiring or absent, brand = the nearest thing due.
 * Never more than one per page: if everything is highlighted, nothing is.
 */
export const FocusPanel: React.FC<FocusPanelProps> = ({ tone, icon, label, action, className = '', children }) => (
  <section aria-label={label} className={`rounded-xl border p-5 sm:p-6 ${SURFACE[tone]} ${className}`.trim()}>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span aria-hidden="true" className={`mt-1 shrink-0 [&>svg]:h-5 [&>svg]:w-5 ${ICON[tone]}`}>
            {icon}
          </span>
        )}
        <p className="text-h4 break-words text-pretty">{children}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  </section>
);
FocusPanel.displayName = 'PasipotiFocusPanel';
