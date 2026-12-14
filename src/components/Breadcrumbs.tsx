import * as React from 'react';
import { ChevronRight } from '../icons/icons';
import { focusRing } from './focusRing';
import { transition } from './motion';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  'aria-label'?: string;
  /** Label for the collapsed middle crumbs on phones. Default "Show full path". */
  collapsedLabel?: string;
  /** The app's router link (react-router `Link`, Next `Link`): rendered for crumbs that have an `href`, receiving it as `to` (and as `href`). Default is a plain anchor. */
  linkAs?: React.ElementType;
}

/*
 * Long names truncate (with the full text in `title`) instead of pushing the page wide.
 * On phones a trail longer than three collapses its middle into an ellipsis, keeping the
 * way home and the current page: the two things you need at 360px.
 */
export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  className = '',
  'aria-label': ariaLabel = 'Breadcrumb',
  collapsedLabel = 'Show full path',
  linkAs,
  ...props
}) => {
  const [expanded, setExpanded] = React.useState(false);
  const collapsible = items.length > 3 && !expanded;
  const hideOnPhone = (i: number) => collapsible && i > 0 && i < items.length - 2;
  const linkCls = `inline-flex min-h-6 max-w-[11rem] items-center rounded-sm px-0.5 hover:text-fg-brand hover:underline sm:max-w-[16rem] pointer-coarse:min-h-11 ${transition} ${focusRing}`;
  return (
    <nav aria-label={ariaLabel} className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-x-1 text-small text-fg-subtle">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          const phoneHidden = hideOnPhone(i);
          return (
            <React.Fragment key={`${item.label}-${i}`}>
              {collapsible && i === 1 && (
                <li className="inline-flex items-center gap-1 sm:hidden">
                  <button
                    type="button"
                    aria-label={collapsedLabel}
                    onClick={() => setExpanded(true)}
                    className={`inline-flex min-h-6 min-w-6 items-center justify-center rounded-sm hover:bg-surface-neutral pointer-coarse:min-h-11 pointer-coarse:min-w-11 ${transition} ${focusRing}`}
                  >
                    …
                  </button>
                  <ChevronRight width={16} height={16} aria-hidden="true" className="shrink-0 text-icon-subtle" />
                </li>
              )}
              <li className={`${phoneHidden ? 'hidden sm:inline-flex' : 'inline-flex'} min-w-0 items-center gap-1`}>
                {last ? (
                  <span
                    aria-current="page"
                    title={item.label}
                    className="min-w-0 max-w-[14rem] truncate font-medium text-fg sm:max-w-[22rem]"
                  >
                    {item.label}
                  </span>
                ) : item.href ? (
                  React.createElement(
                    (linkAs ?? 'a') as React.ElementType,
                    { ...(linkAs ? { to: item.href } : {}), href: item.href, onClick: item.onClick, title: item.label, className: linkCls },
                    <span className="truncate">{item.label}</span>,
                  )
                ) : (
                  <button type="button" onClick={item.onClick} title={item.label} className={linkCls}>
                    <span className="truncate">{item.label}</span>
                  </button>
                )}
                {!last && (
                  <ChevronRight width={16} height={16} aria-hidden="true" className="shrink-0 text-icon-subtle" />
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
Breadcrumbs.displayName = 'PasipotiBreadcrumbs';
