import * as React from 'react';
import { focusRing } from './focusRing';

const ITEM = '[data-pds-tb-item]:not(:disabled)';

/*
 * Roving tabindex, driven by React state (not DOM poking), so buttons that appear after mount
 * (a "Link" button that shows once text is selected) join the tab order correctly.
 * Items register themselves; the toolbar keeps the registry sorted in document order.
 */
interface Registered { id: string; el: HTMLElement; disabled: boolean }
interface ToolbarCtx {
  register: (item: Registered) => () => void;
  activeId: string | null;
  setActiveId: (id: string) => void;
  firstId: string | null;
}
const Ctx = React.createContext<ToolbarCtx | null>(null);

function useToolbarItem(disabled: boolean | undefined, forwarded: React.ForwardedRef<HTMLButtonElement>) {
  const ctx = React.useContext(Ctx);
  const id = React.useId();
  const elRef = React.useRef<HTMLButtonElement | null>(null);
  const setRef = React.useCallback((node: HTMLButtonElement | null) => {
    elRef.current = node;
    if (typeof forwarded === 'function') forwarded(node);
    else if (forwarded) (forwarded as React.MutableRefObject<HTMLButtonElement | null>).current = node;
  }, [forwarded]);
  const register = ctx?.register;
  React.useLayoutEffect(() => {
    if (!register || !elRef.current) return;
    return register({ id, el: elRef.current, disabled: !!disabled });
  }, [register, id, disabled]);
  if (!ctx) return { setRef, tabIndex: undefined, onFocus: undefined };
  const isTabStop = (ctx.activeId ?? ctx.firstId) === id;
  return {
    setRef,
    tabIndex: isTabStop ? 0 : -1,
    onFocus: () => ctx.setActiveId(id),
  };
}

export interface ToolbarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'role' | 'aria-label'> {
  /** Accessible name (required). */
  'aria-label': string;
  orientation?: 'horizontal' | 'vertical';
  /** Wrap onto several rows when space runs out (default true). */
  wrap?: boolean;
}

/** `role=toolbar` with a roving tabindex: one Tab stop, arrows/Home/End move between controls. */
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
  ({ orientation = 'horizontal', wrap = true, className = '', onKeyDown, children, ...rest }, ref) => {
    const inner = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => inner.current as HTMLDivElement);
    const [items, setItems] = React.useState<Registered[]>([]);
    const [activeId, setActiveId] = React.useState<string | null>(null);

    const register = React.useCallback((item: Registered) => {
      setItems((l) =>
        [...l.filter((x) => x.id !== item.id), item].sort((a, b) =>
          a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        ),
      );
      return () => setItems((l) => l.filter((x) => x.id !== item.id));
    }, []);

    const enabled = items.filter((x) => !x.disabled);
    // If the remembered item went away or got disabled, fall back to the first one.
    const validActive = enabled.some((x) => x.id === activeId) ? activeId : null;
    const ctx = React.useMemo<ToolbarCtx>(
      () => ({ register, activeId: validActive, setActiveId, firstId: enabled[0]?.id ?? null }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [register, validActive, items],
    );

    const horiz = orientation === 'horizontal';
    return (
      <Ctx.Provider value={ctx}>
        <div
          {...rest}
          ref={inner}
          role="toolbar"
          aria-orientation={orientation}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented) return;
            const els = Array.from(inner.current?.querySelectorAll<HTMLElement>(ITEM) ?? []);
            const i = els.indexOf(document.activeElement as HTMLElement);
            if (i < 0) return;
            const nextKey = horiz ? 'ArrowRight' : 'ArrowDown';
            const prevKey = horiz ? 'ArrowLeft' : 'ArrowUp';
            let n = -1;
            if (e.key === nextKey) n = (i + 1) % els.length;
            else if (e.key === prevKey) n = (i - 1 + els.length) % els.length;
            else if (e.key === 'Home') n = 0;
            else if (e.key === 'End') n = els.length - 1;
            if (n < 0) return;
            e.preventDefault();
            els[n].focus();
          }}
          className={`flex ${horiz ? `items-center gap-1 ${wrap ? 'flex-wrap' : ''}` : 'flex-col items-stretch gap-1'} ${className}`}
        >
          {children}
        </div>
      </Ctx.Provider>
    );
  },
);
Toolbar.displayName = 'PasipotiToolbar';

export interface ToolbarButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  /** Required when there is no text child (icon-only). Also used as the native tooltip. */
  'aria-label'?: string;
  tone?: 'default' | 'danger';
}

const base = `inline-flex h-8 pointer-coarse:h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 motion-reduce:transition-none active:translate-y-px disabled:cursor-not-allowed disabled:text-fg-disabled ${focusRing}`;
const sizing = (hasText: boolean) => (hasText ? 'px-2.5 pointer-coarse:px-3' : 'w-8 pointer-coarse:w-11');

export const ToolbarButton = React.forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  ({ icon, children, tone = 'default', className = '', title, onFocus, ...rest }, ref) => {
    const item = useToolbarItem(rest.disabled, ref);
    return (
      <button
        type="button"
        title={title ?? (children ? undefined : rest['aria-label'])}
        {...rest}
        ref={item.setRef}
        tabIndex={item.tabIndex ?? rest.tabIndex}
        onFocus={(e) => { onFocus?.(e); item.onFocus?.(); }}
        data-pds-tb-item=""
        className={`${base} ${sizing(!!children)} ${tone === 'danger' ? 'text-fg-danger hover:bg-surface-danger-subtle active:bg-surface-danger-subtle' : 'text-fg hover:bg-surface-neutral active:bg-surface-selected-subtle'} ${className}`}
      >
        {icon && <span aria-hidden="true" className="inline-flex h-4 w-4 items-center justify-center">{icon}</span>}
        {children}
      </button>
    );
  },
);
ToolbarButton.displayName = 'PasipotiToolbarButton';

export interface ToggleButtonProps extends Omit<ToolbarButtonProps, 'tone'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

export const ToggleButton = React.forwardRef<HTMLButtonElement, ToggleButtonProps>(
  ({ pressed, defaultPressed = false, onPressedChange, icon, children, className = '', title, onClick, onFocus, ...rest }, ref) => {
    const [inner, setInner] = React.useState(defaultPressed);
    const on = pressed ?? inner;
    const item = useToolbarItem(rest.disabled, ref);
    return (
      <button
        type="button"
        title={title ?? (children ? undefined : rest['aria-label'])}
        {...rest}
        ref={item.setRef}
        tabIndex={item.tabIndex ?? rest.tabIndex}
        onFocus={(e) => { onFocus?.(e); item.onFocus?.(); }}
        data-pds-tb-item=""
        aria-pressed={on}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          if (pressed === undefined) setInner(!on);
          onPressedChange?.(!on);
        }}
        className={`${base} ${sizing(!!children)} ${on ? 'bg-surface-selected-subtle text-fg-brand ring-1 ring-inset ring-stroke-brand' : 'text-fg hover:bg-surface-neutral active:bg-surface-selected-subtle'} ${className}`}
      >
        {icon && <span aria-hidden="true" className="inline-flex h-4 w-4 items-center justify-center">{icon}</span>}
        {children}
      </button>
    );
  },
);
ToggleButton.displayName = 'PasipotiToggleButton';

export const ToolbarSeparator: React.FC<{ orientation?: 'horizontal' | 'vertical'; className?: string }> = ({ orientation = 'horizontal', className = '' }) => (
  // The separator runs perpendicular to the toolbar axis.
  <div
    role="separator"
    aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
    className={`shrink-0 bg-stroke ${orientation === 'horizontal' ? 'mx-1 h-5 w-px' : 'my-1 h-px w-full'} ${className}`}
  />
);
ToolbarSeparator.displayName = 'PasipotiToolbarSeparator';
