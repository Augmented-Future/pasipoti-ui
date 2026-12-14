import React, { useId, useState } from 'react';
import { ChevronDown } from '../icons/icons';
import { focusRing } from './focusRing';

export interface AccordionItem {
  id: string;
  title: React.ReactNode;
  /** One quiet line under the title, visible while closed. */
  summary?: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Allow several open at once. Default: one at a time. */
  multiple?: boolean;
  /** Ids open at first. */
  defaultOpen?: string[];
  /** Controlled: the ids that are open. Pair with `onOpenChange`. */
  open?: string[];
  onOpenChange?: (ids: string[]) => void;
  className?: string;
}

/*
 * Accordion: rows that open in place. Each header is a real button (44px on touch) with
 * aria-expanded / aria-controls; the chevron turns so open and closed are obvious, not implied.
 */
export const Accordion: React.FC<AccordionProps> = ({ items, multiple = false, defaultOpen = [], open: openProp, onOpenChange, className = '' }) => {
  const base = useId();
  const [inner, setInner] = useState<string[]>(defaultOpen);
  const open = openProp ?? inner;
  const toggle = (id: string) => {
    const next = open.includes(id) ? open.filter((x) => x !== id) : multiple ? [...open, id] : [id];
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };

  return (
    <div className={`divide-y divide-stroke rounded-lg border border-stroke bg-surface-raised ${className}`.trim()}>
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        const panelId = `${base}-${item.id}-panel`;
        const buttonId = `${base}-${item.id}-button`;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(item.id)}
                className={`flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 ease-out hover:bg-surface-neutral disabled:cursor-not-allowed disabled:text-fg-disabled motion-reduce:transition-none pointer-coarse:min-h-14 ${focusRing}`}
              >
                <span className="min-w-0">
                  <span className="block break-words text-body font-medium text-fg">{item.title}</span>
                  {item.summary && <span className="block break-words text-small text-fg-subtle">{item.summary}</span>}
                </span>
                <ChevronDown
                  width={20}
                  height={20}
                  aria-hidden="true"
                  className={`shrink-0 text-icon transition-transform duration-150 ease-out motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!isOpen} className="px-4 pb-4 pt-1 text-body text-fg">
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
};
Accordion.displayName = 'PasipotiAccordion';
