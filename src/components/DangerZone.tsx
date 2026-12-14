import * as React from 'react';
import { focusRing } from './focusRing';
import { transition } from './motion';

export interface DangerZoneAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export interface DangerZoneProps {
  /** Short and plain, e.g. "Delete this class". */
  title: string;
  /** What happens, and whether it can be undone. Say it plainly. */
  description?: React.ReactNode;
  /** The one dangerous button. */
  action: DangerZoneAction;
  /** Heading level for the title. Default 3. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/*
 * A bordered, danger-toned panel for the irreversible thing at the bottom of a settings page.
 * Danger is told three ways, not by colour alone: a labelled heading, a left bar, and a button
 * that names the action. The button sits apart from the text so a thumb on the page does not
 * land on it by accident. Use ConfirmDialog for the final "are you sure" step.
 */
export const DangerZone: React.FC<DangerZoneProps> = ({ title, description, action, headingLevel = 3, className = '' }) => {
  const H = `h${headingLevel}` as 'h2' | 'h3' | 'h4';
  const uid = React.useId();
  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={[
        'flex flex-col gap-4 rounded-lg border border-stroke-danger bg-surface-danger-subtle p-4 shadow-[inset_4px_0_0_0_var(--color-action-danger)] sm:flex-row sm:items-center sm:justify-between sm:p-5',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="min-w-0">
        <H id={`${uid}-t`} className="text-body font-semibold text-fg-danger break-words">
          {title}
        </H>
        {description && <div className="mt-1 text-small text-fg-subtle break-words">{description}</div>}
      </div>
      <button
        type="button"
        onClick={action.onClick}
        disabled={action.disabled}
        className={`inline-flex h-10 pointer-coarse:h-11 shrink-0 items-center justify-center rounded-md bg-action-danger px-4 text-sm font-medium text-action-on-danger hover:bg-action-danger-hover active:translate-y-px disabled:cursor-not-allowed disabled:bg-surface-neutral disabled:text-fg-disabled ${transition} ${focusRing}`}
      >
        {action.label}
      </button>
    </section>
  );
};
DangerZone.displayName = 'PasipotiDangerZone';
