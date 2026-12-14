import * as React from 'react';

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Usually a <Breadcrumbs />, rendered above the title. */
  breadcrumbs?: React.ReactNode;
  /** Buttons etc., right-aligned on wide screens, stacked below on narrow. */
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbs,
  actions,
  className = '',
  ...props
}) => (
  <header className={['mb-6', className].filter(Boolean).join(' ')} {...props}>
    {breadcrumbs && <div className="mb-2">{breadcrumbs}</div>}
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-h2 sm:text-h1 text-fg break-words text-balance">{title}</h1>
        {description && <p className="mt-1 text-body text-fg-subtle break-words">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">{actions}</div>}
    </div>
  </header>
);
PageHeader.displayName = 'PasipotiPageHeader';
