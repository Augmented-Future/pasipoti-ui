import React, { useId } from 'react';

export interface SectionProps {
  title: string;
  /** One line under the title saying what this group is for. */
  description?: string;
  /** A hairline above the section (the default way to separate groups: open layout, not cards). */
  divider?: boolean;
  headingLevel?: 2 | 3;
  /** Controls on the right of the heading ("Add", "View all"). */
  actions?: React.ReactNode;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

/*
 * Section: heading, optional one-line description, a hairline above. The default way to group
 * content on a page. Not a card: most screens read calmer as open layout than as boxes inside boxes.
 * Built from what Parents, Schools and Mail each re-made locally.
 */
export const Section: React.FC<SectionProps> = ({
  title,
  description,
  divider = true,
  headingLevel = 2,
  actions,
  id,
  className = '',
  children,
}) => {
  const auto = useId();
  const headingId = id ?? auto;
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <section aria-labelledby={headingId} className={`${divider ? 'border-t border-stroke pt-6' : ''} ${className}`.trim()}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <H id={headingId} className="text-h4 text-fg break-words">
            {title}
          </H>
          {description && <p className="mt-1 max-w-prose text-small text-fg-subtle text-pretty">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
};

Section.displayName = 'PasipotiSection';
