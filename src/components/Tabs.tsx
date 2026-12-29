import * as React from 'react';
import { focusRing } from './focusRing';
import { transition } from './motion';

export interface TabItem {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  /** Panel content. Only the selected panel is rendered. */
  content?: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  'aria-label'?: string;
  className?: string;
  /** `vertical` stacks the tabs in a column on the left (settings pages); arrows are Up/Down. Default horizontal. */
  orientation?: 'horizontal' | 'vertical';
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  value,
  defaultValue,
  onChange,
  'aria-label': ariaLabel,
  className = '',
  orientation = 'horizontal',
}) => {
  const vertical = orientation === 'vertical';
  const baseId = React.useId();
  const [inner, setInner] = React.useState(defaultValue ?? items.find((i) => !i.disabled)?.value);
  const current = value ?? inner;
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  const select = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const enabled = items.filter((i) => !i.disabled);
    if (!enabled.length) return;
    const idx = enabled.findIndex((i) => i.value === current);
    let next = -1;
    const nextKey = vertical ? 'ArrowDown' : 'ArrowRight';
    const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft';
    if (e.key === nextKey) next = (idx + 1) % enabled.length;
    else if (e.key === prevKey) next = (idx - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const target = enabled[next].value;
    select(target);
    refs.current[target]?.focus();
  };

  const active = items.find((i) => i.value === current);

  // On phones the strip scrolls; keep the selected tab in view so you never lose where you are.
  React.useEffect(() => {
    const el = current ? refs.current[current] : null;
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [current]);

  return (
    <div className={`${vertical ? 'flex flex-col gap-4 sm:flex-row sm:gap-6' : ''} ${className}`.trim()}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation={orientation}
        onKeyDown={onKeyDown}
        className={
          vertical
            ? 'flex shrink-0 flex-col gap-1 border-stroke sm:w-56 sm:border-r'
            : 'flex gap-1 overflow-x-auto overscroll-x-contain border-b border-stroke sm:gap-3'
        }
      >
        {items.map((item) => {
          const selected = item.value === current;
          return (
            <button
              key={item.value}
              ref={(el) => {
                refs.current[item.value] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.value}`}
              aria-selected={selected}
              aria-controls={selected && item.content !== undefined ? `${baseId}-panel-${item.value}` : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.value)}
              title={typeof item.label === 'string' ? item.label : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center px-3 text-sm ${transition} disabled:text-fg-disabled disabled:cursor-not-allowed ${focusRing} ${
                vertical
                  ? `-mr-px w-full rounded-l-md border-r-[3px] text-left ${
                      selected
                        ? 'border-stroke-brand bg-surface-selected-subtle font-semibold text-fg-brand'
                        : 'border-transparent font-medium text-fg-subtle hover:bg-surface-neutral hover:text-fg'
                    }`
                  : `-mb-px h-11 max-w-[16rem] rounded-t-md border-b-[3px] ${
                      selected
                        ? 'border-stroke-brand font-semibold text-fg-brand'
                        : 'border-transparent font-medium text-fg-subtle hover:bg-surface-neutral hover:text-fg'
                    }`
              }`}
            >
              <span className={vertical ? 'min-w-0 break-words py-2' : 'truncate'}>{item.label}</span>
            </button>
          );
        })}
      </div>
      {active?.content !== undefined && (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${active.value}`}
          aria-labelledby={`${baseId}-tab-${active.value}`}
          tabIndex={0}
          className={`${vertical ? 'min-w-0 flex-1' : 'pt-4'} rounded-sm ${focusRing}`}
        >
          {active.content}
        </div>
      )}
    </div>
  );
};
Tabs.displayName = 'PasipotiTabs';
