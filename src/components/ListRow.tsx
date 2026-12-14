import React from 'react';
import { focusRing } from './focusRing';
import { transition } from './motion';

export type ListRowTone = 'default' | 'danger' | 'warning' | 'success';

export interface ListRowProps {
  /** A 16px icon (decorative). */
  icon?: React.ReactNode;
  tone?: ListRowTone;
  title: React.ReactNode;
  /** A quieter second line (date, amount, who). */
  detail?: React.ReactNode;
  /** Trailing control (button, menu, badge). */
  action?: React.ReactNode;
  /** Put the action under the text (narrow columns). */
  stacked?: boolean;
  className?: string;
  /** Marks the row as the chosen one (a list you pick from). Shown with a bar, a tint and a tick, never colour alone. */
  selected?: boolean;
  /** Makes the text area a 44px button. The trailing `action` stays a separate control. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /**
   * `asChild` passes ONE element as `children` (a router `<Link to="/x" />`): it becomes the row's clickable
   * area and gets the row's icon and text as its content.
   */
  asChild?: boolean;
  children?: React.ReactElement;
  /** Spoken (not shown) next to the title of the selected row. Default "Selected". */
  selectedLabel?: string;
  disabled?: boolean;
}

const ICON_TONE: Record<ListRowTone, string> = {
  default: 'text-icon-subtle',
  danger: 'text-fg-danger',
  warning: 'text-fg-warning',
  success: 'text-fg-success',
};

/** A plain list with hairline dividers: put ListRow items inside. */
export const List: React.FC<React.HTMLAttributes<HTMLUListElement>> = ({ className = '', ...props }) => (
  <ul className={`divide-y divide-stroke ${className}`.trim()} {...props} />
);
List.displayName = 'PasipotiList';

/*
 * One row of a list: icon, a sentence, an optional detail line, an optional trailing action.
 * Long text wraps (never clips); on a phone the action drops under the text if it does not fit.
 * With `onClick` or `asChild` the text area is a 44px button; `selected` adds a navy bar, a tint and a tick.
 */
export const ListRow: React.FC<ListRowProps> = ({
  icon,
  tone = 'default',
  title,
  detail,
  action,
  stacked = false,
  className = '',
  selected = false,
  onClick,
  asChild = false,
  children,
  selectedLabel = 'Selected',
  disabled = false,
}) => {
  const interactive = !!onClick || (asChild && React.isValidElement(children));

  const content = (
    <>
      {icon && (
        <span aria-hidden="true" className={`mt-0.5 shrink-0 [&>svg]:h-4 [&>svg]:w-4 ${ICON_TONE[tone]}`}>
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 text-left">
        <span className="block break-words text-small text-fg">{title}</span>
        {detail && <span className="block break-words text-small text-fg-subtle">{detail}</span>}
      </span>
      {selected && (
        <>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 shrink-0 text-fg-brand"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          <span className="sr-only">{selectedLabel}</span>
        </>
      )}
    </>
  );

  const areaClasses = `flex min-w-0 items-start gap-3 text-left ${
    interactive
      ? `-mx-3 min-h-11 w-[calc(100%+1.5rem)] cursor-pointer rounded-md px-3 py-1.5 ${transition} ${focusRing} ${
          selected ? 'bg-surface-selected-subtle shadow-[inset_3px_0_0_var(--pds-border-brand)]' : 'hover:bg-surface-neutral'
        } ${disabled ? 'cursor-not-allowed text-fg-disabled' : ''}`
      : ''
  }`;

  let area: React.ReactNode;
  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, unknown>>;
    area = React.cloneElement(
      child,
      {
        className: `${areaClasses} ${(child.props.className as string | undefined) ?? ''}`.trim(),
        'aria-current': selected ? 'true' : undefined,
        'aria-disabled': disabled || undefined,
        onClick: disabled
          ? (e: React.MouseEvent) => e.preventDefault()
          : (e: React.MouseEvent<HTMLElement>) => {
              (child.props.onClick as ((ev: React.MouseEvent<HTMLElement>) => void) | undefined)?.(e);
              onClick?.(e);
            },
      },
      content,
    );
  } else if (onClick) {
    area = (
      <button type="button" onClick={onClick} disabled={disabled} aria-current={selected ? 'true' : undefined} className={areaClasses}>
        {content}
      </button>
    );
  } else {
    area = <div className={areaClasses}>{content}</div>;
  }

  return (
    <li
      className={`flex gap-3 ${interactive ? 'py-1 pointer-coarse:py-1' : 'py-3 pointer-coarse:py-4'} ${stacked ? 'flex-col' : 'flex-wrap items-center justify-between'} ${className}`.trim()}
    >
      <div className={`min-w-0 ${stacked ? '' : 'flex-1'}`}>{area}</div>
      {action && <div className={stacked ? 'pl-7' : 'shrink-0'}>{action}</div>}
    </li>
  );
};
ListRow.displayName = 'PasipotiListRow';
