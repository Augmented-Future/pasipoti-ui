import * as React from 'react';
import { createPortal } from 'react-dom';
import { enter } from './motion';
import { isPhoneWidth } from './Modal';

/* ------------------------------------------------------------------ types */

export type MenuPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

export interface MenuItemEntry {
  type?: 'item';
  /** Stable key. Falls back to the index. */
  id?: string;
  label: React.ReactNode;
  /** Plain-text label used for typeahead when `label` is not a string. */
  textValue?: string;
  icon?: React.ReactNode;
  /** Right-aligned keyboard hint, e.g. "Ctrl+K". Display only. */
  shortcut?: string;
  disabled?: boolean;
  tone?: 'default' | 'danger';
  /** Makes the item a `menuitemcheckbox` / `menuitemradio`. */
  checkable?: 'checkbox' | 'radio';
  checked?: boolean;
  /** Keep the menu open after selecting (default: closes). */
  keepOpen?: boolean;
  onSelect?: () => void;
  /** One level of submenu. */
  submenu?: MenuEntry[];
}
export interface MenuSeparatorEntry { type: 'separator'; id?: string }
export interface MenuLabelEntry { type: 'label'; id?: string; label: React.ReactNode }
export type MenuEntry = MenuItemEntry | MenuSeparatorEntry | MenuLabelEntry;

export interface MenuTriggerApi {
  ref: React.RefObject<any>;
  open: boolean;
  onClick: (e: React.MouseEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  id: string;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
}

export interface DropdownMenuProps {
  /** A render-prop (spread the api on your button) or a single button element. */
  trigger: React.ReactElement | ((api: MenuTriggerApi) => React.ReactNode);
  entries: MenuEntry[];
  placement?: MenuPlacement;
  /** Accessible name for the menu. Defaults to the trigger's label. */
  'aria-label'?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export interface ContextMenuProps {
  entries: MenuEntry[];
  children: React.ReactNode;
  disabled?: boolean;
  'aria-label'?: string;
  /** Long-press duration in ms for touch. */
  longPressMs?: number;
  className?: string;
  /**
   * Open the menu at a screen point (client coordinates) from your own code, e.g. from a custom gesture or a
   * toolbar button: `<ContextMenu position={pos} onPositionClose={() => setPos(null)} />`. `null` = closed by you.
   * The same thing without state: `ref.current.openAt(x, y)`.
   */
  position?: { x: number; y: number } | null;
  /** Called when a menu opened with `position` or `openAt` closes (Escape, outside click, a choice). */
  onPositionClose?: () => void;
}

/** Handle on a ContextMenu (`ref`) for opening it from code. */
export interface ContextMenuHandle {
  openAt: (x: number, y: number) => void;
  close: () => void;
}

/* ------------------------------------------------------------ positioning */

interface Box { left: number; top: number; right: number; bottom: number }

/** Pure positioning: below/above the anchor, flipping at viewport edges and clamping. */
export function computeMenuPosition(
  anchor: Box,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  placement: MenuPlacement | 'right-start' = 'bottom-start',
  gap = 4,
  margin = 8,
): { left: number; top: number; side: 'top' | 'bottom' | 'left' | 'right' } {
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, Math.max(min, max)));
  if (placement === 'right-start') {
    let left = anchor.right + gap;
    let side: 'left' | 'right' = 'right';
    if (left + size.width > viewport.width - margin && anchor.left - gap - size.width >= margin) {
      left = anchor.left - gap - size.width;
      side = 'left';
    }
    return {
      left: clamp(left, margin, viewport.width - size.width - margin),
      top: clamp(anchor.top - 4, margin, viewport.height - size.height - margin),
      side,
    };
  }
  const [v, h] = placement.split('-') as ['top' | 'bottom', 'start' | 'end'];
  const below = anchor.bottom + gap;
  const above = anchor.top - gap - size.height;
  let side: 'top' | 'bottom' = v;
  let top: number;
  if (v === 'bottom') {
    if (below + size.height > viewport.height - margin && above >= margin) { top = above; side = 'top'; } else top = below;
  } else if (above < margin && below + size.height <= viewport.height - margin) { top = below; side = 'bottom'; } else top = above;
  let left = h === 'start' ? anchor.left : anchor.right - size.width;
  if (h === 'start' && left + size.width > viewport.width - margin) left = anchor.right - size.width;
  return {
    left: clamp(left, margin, viewport.width - size.width - margin),
    top: clamp(top, margin, viewport.height - size.height - margin),
    side,
  };
}

/* ------------------------------------------------------------------ panel */

interface PanelProps {
  entries: MenuEntry[];
  anchor: Box;
  placement: MenuPlacement | 'right-start';
  rootId: string;
  /** Close this panel. `restoreFocus` returns focus to whatever opened it. */
  onClose: (restoreFocus: boolean) => void;
  /** Close the whole tree (after a selection). */
  onCloseAll: () => void;
  initialFocus: 'first' | 'last' | 'none';
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
  isSub?: boolean;
}

const isItem = (e: MenuEntry): e is MenuItemEntry => !e.type || e.type === 'item';

function CheckGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5l3.2 3.2L13 4.8" />
    </svg>
  );
}

function MenuPanel({ entries, anchor, placement, rootId, onClose, onCloseAll, initialFocus, id, className = '', isSub, ...aria }: PanelProps) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState<React.CSSProperties>({ position: 'fixed', top: 0, left: 0, visibility: 'hidden' });
  const [subOpen, setSubOpen] = React.useState<{ key: string; focus: boolean } | null>(null);
  const typeahead = React.useRef<{ buf: string; t: ReturnType<typeof setTimeout> | undefined }>({ buf: '', t: undefined });
  const hasCheckable = entries.some((e) => isItem(e) && e.checkable);
  // On phones the menu is a bottom sheet (thumb-reachable, full width) instead of a floating panel.
  const [sheet] = React.useState(isPhoneWidth);

  const enabledItems = () =>
    Array.from(panelRef.current?.children ?? []).filter(
      (el): el is HTMLElement => (el as HTMLElement).hasAttribute('data-pds-item') && el.getAttribute('aria-disabled') !== 'true',
    );

  const reposition = React.useCallback(() => {
    const p = panelRef.current;
    if (!p || sheet) return;
    const r = p.getBoundingClientRect();
    const { left, top } = computeMenuPosition(anchor, { width: r.width, height: r.height }, { width: window.innerWidth, height: window.innerHeight }, placement);
    setPos({ position: 'fixed', left, top });
  }, [anchor, placement, sheet]);

  React.useEffect(() => {
    const a = enter(panelRef.current, sheet ? 'slide-up' : 'pop');
    return () => a?.cancel();
  }, [sheet]);

  React.useLayoutEffect(() => {
    reposition();
    window.addEventListener('resize', reposition);
    return () => window.removeEventListener('resize', reposition);
  }, [reposition]);

  React.useEffect(() => {
    const items = enabledItems();
    if (initialFocus === 'first') items[0]?.focus();
    else if (initialFocus === 'last') items[items.length - 1]?.focus();
    else panelRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => () => clearTimeout(typeahead.current.t), []);

  const move = (to: 'next' | 'prev' | 'first' | 'last') => {
    const items = enabledItems();
    if (!items.length) return;
    const i = items.indexOf(document.activeElement as HTMLElement);
    let n = 0;
    if (to === 'first') n = 0;
    else if (to === 'last') n = items.length - 1;
    else if (to === 'next') n = i < 0 ? 0 : (i + 1) % items.length;
    else n = i < 0 ? items.length - 1 : (i - 1 + items.length) % items.length;
    items[n].focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation(); // keep nested panels from bubbling into their parent
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); move('next'); return;
      case 'ArrowUp': e.preventDefault(); move('prev'); return;
      case 'Home': e.preventDefault(); move('first'); return;
      case 'End': e.preventDefault(); move('last'); return;
      case 'Escape': e.preventDefault(); onClose(true); return;
      case 'ArrowLeft': if (isSub) { e.preventDefault(); onClose(true); } return;
      case 'Tab': onClose(true); return;
      case 'ArrowRight': {
        const el = document.activeElement as HTMLElement | null;
        if (el?.getAttribute('aria-haspopup') === 'menu') { e.preventDefault(); el.click(); }
        return;
      }
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' ') {
      const ta = typeahead.current;
      clearTimeout(ta.t);
      ta.buf += e.key.toLowerCase();
      ta.t = setTimeout(() => { ta.buf = ''; }, 600);
      const items = enabledItems();
      const text = (el: HTMLElement) => (el.getAttribute('data-text') ?? '').toLowerCase();
      const start = Math.max(0, items.indexOf(document.activeElement as HTMLElement));
      const ordered = ta.buf.length === 1 ? [...items.slice(start + 1), ...items.slice(0, start + 1)] : [...items.slice(start), ...items.slice(0, start)];
      ordered.find((el) => text(el).startsWith(ta.buf))?.focus();
    }
  };

  const select = (entry: MenuItemEntry) => {
    if (entry.disabled) return;
    entry.onSelect?.();
    if (!entry.keepOpen) onCloseAll();
  };

  return createPortal(
    <>
    {sheet && !isSub && <div aria-hidden="true" data-pds-scrim="" className="fixed inset-0 z-toast bg-surface-brand/50" />}
    <div
      ref={panelRef}
      id={id}
      role="menu"
      tabIndex={-1}
      aria-orientation="vertical"
      aria-label={aria['aria-label']}
      aria-labelledby={aria['aria-labelledby']}
      data-pds-menu={rootId}
      style={sheet ? (isSub ? { zIndex: 510 } : undefined) : { ...pos, maxHeight: 'calc(100dvh - 16px)' }}
      onKeyDown={onKeyDown}
      className={`z-toast overflow-y-auto bg-surface-overlay text-sm text-fg shadow-overlay focus:outline-none ${
        sheet
          ? 'fixed inset-x-0 bottom-0 max-h-[80dvh] rounded-t-xl border-t border-stroke pb-[max(0.5rem,env(safe-area-inset-bottom))]'
          : 'min-w-48 max-w-xs rounded-lg border border-stroke py-1'
      } ${className}`}
    >
      {sheet && <span aria-hidden="true" data-sheet-handle="" className="mx-auto mb-1 mt-2 block h-1 w-10 rounded-pill bg-stroke-input" />}
      {entries.map((entry, idx) => {
        const key = entry.id ?? String(idx);
        if (entry.type === 'separator') return <div key={key} role="separator" className="my-1 h-px bg-stroke" />;
        if (entry.type === 'label') {
          return (
            <div key={key} role="presentation" className="px-3 pb-1 pt-2 text-sm font-medium text-fg-subtle">
              {entry.label}
            </div>
          );
        }
        const role = entry.checkable === 'checkbox' ? 'menuitemcheckbox' : entry.checkable === 'radio' ? 'menuitemradio' : 'menuitem';
        const hasSub = !!entry.submenu?.length;
        const danger = entry.tone === 'danger';
        const text = entry.textValue ?? (typeof entry.label === 'string' ? entry.label : '');
        const open = subOpen?.key === key;
        return (
          <React.Fragment key={key}>
            <button
              type="button"
              role={role}
              data-pds-item=""
              data-text={text}
              title={text || undefined}
              tabIndex={-1}
              aria-disabled={entry.disabled || undefined}
              aria-checked={entry.checkable ? !!entry.checked : undefined}
              aria-haspopup={hasSub ? 'menu' : undefined}
              aria-expanded={hasSub ? open : undefined}
              onMouseEnter={(e) => {
                if (entry.disabled) return;
                e.currentTarget.focus();
                setSubOpen(hasSub ? { key, focus: false } : null);
              }}
              onClick={() => {
                if (entry.disabled) return;
                if (hasSub) setSubOpen({ key, focus: true });
                else select(entry);
              }}
              className={`flex min-h-10 pointer-coarse:min-h-12 w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition-colors duration-100 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stroke-focused ${sheet ? 'min-h-12 text-base' : ''} ${
                entry.disabled
                  ? 'cursor-not-allowed text-fg-disabled'
                  : danger
                    ? 'text-fg-danger focus:bg-surface-danger-subtle active:bg-surface-danger-subtle'
                    : 'text-fg focus:bg-surface-neutral active:bg-surface-selected-subtle'
              }`}
            >
              {hasCheckable && (
                <span aria-hidden="true" className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-fg-brand">
                  {entry.checked ? (entry.checkable === 'radio' ? <span className="h-2 w-2 rounded-pill bg-action-primary" /> : <CheckGlyph />) : null}
                </span>
              )}
              {entry.icon && <span aria-hidden="true" className={`inline-flex h-4 w-4 shrink-0 items-center justify-center ${danger ? '' : 'text-icon-subtle'}`}>{entry.icon}</span>}
              <span className="min-w-0 flex-1 break-words">{entry.label}</span>
              {entry.shortcut && <span aria-hidden="true" className="ml-3 shrink-0 text-xs text-fg-subtle pointer-coarse:hidden">{entry.shortcut}</span>}
              {hasSub && (
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-icon-subtle">
                  <path d="M6 3l5 5-5 5" />
                </svg>
              )}
            </button>
            {hasSub && open && (
              <SubPanel
                parentPanel={panelRef}
                entries={entry.submenu!}
                rootId={rootId}
                focus={subOpen!.focus}
                onClose={(restore) => {
                  const parentItem = panelRef.current?.querySelector<HTMLElement>('[aria-expanded="true"]');
                  setSubOpen(null);
                  if (restore) parentItem?.focus();
                }}
                onCloseAll={onCloseAll}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
    </>,
    document.body,
  );
}

function SubPanel({ parentPanel, focus, onClose, ...rest }: { parentPanel: React.RefObject<HTMLDivElement | null>; entries: MenuEntry[]; rootId: string; focus: boolean; onClose: (r: boolean) => void; onCloseAll: () => void }) {
  const [anchor, setAnchor] = React.useState<Box>({ left: 0, top: 0, right: 0, bottom: 0 });
  React.useLayoutEffect(() => {
    const el = parentPanel.current?.querySelector<HTMLElement>('[aria-expanded="true"]');
    if (el) {
      const r = el.getBoundingClientRect();
      setAnchor({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
    }
  }, [parentPanel]);
  return <MenuPanel {...rest} anchor={anchor} placement="right-start" isSub initialFocus={focus ? 'first' : 'none'} onClose={onClose} />;
}

/** Closes when a mousedown lands outside every panel of this menu tree (and outside `except`). */
function useOutsideClose(active: boolean, rootId: string, except: React.RefObject<HTMLElement | null> | null, close: () => void) {
  const ref = React.useRef(close);
  ref.current = close;
  React.useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest?.(`[data-pds-menu="${rootId}"]`)) return;
      if (except?.current?.contains(t as Node)) return;
      ref.current();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [active, rootId, except]);
}

const rectOf = (el: HTMLElement | null): Box => {
  const r = el?.getBoundingClientRect();
  return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : { left: 0, top: 0, right: 0, bottom: 0 };
};

/* --------------------------------------------------------------- dropdown */

export function DropdownMenu({
  trigger, entries, placement = 'bottom-start', open: openProp, defaultOpen = false, onOpenChange, className, ...rest
}: DropdownMenuProps) {
  const uid = React.useId();
  const menuId = `${uid}-menu`;
  const triggerId = `${uid}-trigger`;
  const wrapRef = React.useRef<HTMLElement>(null);
  const [inner, setInner] = React.useState(defaultOpen);
  const [initialFocus, setInitialFocus] = React.useState<'first' | 'last' | 'none'>('first');
  const open = openProp ?? inner;
  const [anchor, setAnchor] = React.useState<Box>({ left: 0, top: 0, right: 0, bottom: 0 });

  const setOpen = (v: boolean) => {
    if (openProp === undefined) setInner(v);
    onOpenChange?.(v);
  };
  const focusTrigger = () => {
    const root = wrapRef.current;
    (root?.matches('button,[tabindex]') ? root : root?.querySelector<HTMLElement>('button,[tabindex],a[href]'))?.focus();
  };
  const show = (focus: 'first' | 'last' | 'none') => {
    setAnchor(rectOf(wrapRef.current));
    setInitialFocus(focus);
    setOpen(true);
  };
  const close = (restore: boolean) => {
    setOpen(false);
    if (restore) focusTrigger();
  };
  useOutsideClose(open, menuId, wrapRef, () => close(false));

  const api: MenuTriggerApi = {
    ref: wrapRef,
    open,
    id: triggerId,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => {
      if (open) close(false); else show('first');
    },
    onKeyDown: (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); show('first'); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); show('last'); }
      // After a mouse click the trigger can keep focus; Escape must still close the menu it opened.
      else if (e.key === 'Escape' && open) { e.preventDefault(); close(true); }
    },
  };

  let node: React.ReactNode;
  if (typeof trigger === 'function') node = trigger(api);
  else {
    const el = trigger as React.ReactElement<any>;
    node = (
      <span ref={wrapRef} className="inline-flex">
        {React.cloneElement(el, {
          id: el.props.id ?? triggerId,
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          'aria-controls': api['aria-controls'],
          onClick: (e: React.MouseEvent) => { el.props.onClick?.(e); api.onClick(e); },
          onKeyDown: (e: React.KeyboardEvent) => { el.props.onKeyDown?.(e); api.onKeyDown(e); },
        })}
      </span>
    );
  }

  return (
    <>
      {node}
      {open && (
        <MenuPanel
          id={menuId}
          entries={entries}
          anchor={anchor}
          placement={placement}
          rootId={menuId}
          initialFocus={initialFocus}
          aria-label={rest['aria-label']}
          aria-labelledby={rest['aria-label'] ? undefined : triggerId}
          className={className}
          onClose={close}
          onCloseAll={() => close(true)}
        />
      )}
    </>
  );
}
DropdownMenu.displayName = 'PasipotiDropdownMenu';

/* ---------------------------------------------------------------- context */

export const ContextMenu = React.forwardRef<ContextMenuHandle, ContextMenuProps>(function ContextMenu(
  { entries, children, disabled, longPressMs = 500, className = '', position, onPositionClose, ...rest },
  handleRef,
) {
  const menuId = `${React.useId()}-ctx`;
  const [ownState, setState] = React.useState<{ box: Box; focus: 'first' | 'none' } | null>(null);
  const state = position ? { box: { left: position.x, top: position.y, right: position.x, bottom: position.y }, focus: 'first' as const } : ownState;
  const returnTo = React.useRef<HTMLElement | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClick = React.useRef(false);

  const openAt = (x: number, y: number, focus: 'first' | 'none') => {
    returnTo.current = document.activeElement as HTMLElement | null;
    setState({ box: { left: x, top: y, right: x, bottom: y }, focus });
  };
  const close = (restore: boolean) => {
    setState(null);
    if (restore) returnTo.current?.focus?.();
    onPositionClose?.();
  };
  React.useImperativeHandle(handleRef, () => ({ openAt: (x, y) => openAt(x, y, 'first'), close: () => close(true) }));
  useOutsideClose(!!state, menuId, null, () => close(false));
  const clearTimer = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  React.useEffect(() => clearTimer, []);

  return (
    <div
      className={className}
      onContextMenu={(e) => {
        if (disabled) return;
        e.preventDefault();
        openAt(e.clientX, e.clientY, 'first');
      }}
      onKeyDown={(e) => {
        if (disabled) return;
        if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') {
          e.preventDefault();
          const r = (e.target as HTMLElement).getBoundingClientRect();
          openAt(r.left + 8, r.bottom, 'first');
        }
      }}
      onTouchStart={(e) => {
        if (disabled) return;
        const t = e.touches[0];
        clearTimer();
        timer.current = setTimeout(() => { suppressClick.current = true; openAt(t.clientX, t.clientY, 'first'); }, longPressMs);
      }}
      onTouchMove={clearTimer}
      onTouchEnd={clearTimer}
      onTouchCancel={clearTimer}
      onClickCapture={(e) => { if (suppressClick.current) { suppressClick.current = false; e.preventDefault(); e.stopPropagation(); } }}
    >
      {children}
      {state && (
        <MenuPanel
          id={menuId}
          entries={entries}
          anchor={state.box}
          placement="bottom-start"
          rootId={menuId}
          initialFocus={state.focus}
          aria-label={rest['aria-label'] ?? 'Context menu'}
          onClose={close}
          onCloseAll={() => close(true)}
        />
      )}
    </div>
  );
});
ContextMenu.displayName = 'PasipotiContextMenu';
