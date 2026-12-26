import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { PasipotiLogo, brandFor } from '@pasipoti/brand';
import { focusRing } from './focusRing';
import { enter, transition } from './motion';

/**
 * AppHeader - the ONE horizontal header every Pasipoti product mounts.
 *
 * Rules it encodes (see the Pasipoti brand + header rules):
 *  - Left: the brand lockup (P icon + "Pasipoti" + product name, in the product's group colour),
 *    rendered by `@pasipoti/brand`. Below `sm` it collapses to the P icon alone.
 *  - Centre: config-driven primary navigation. A flat link, or a group that opens a dropdown.
 *    Entries that do not fit move into a "More" menu; below `md` everything folds into a menu sheet.
 *  - Right: `actions` -> `orgSwitcher` -> `productSwitcher` -> `userMenu`, in that order, always.
 *    The switchers live on the right of the header in EVERY app; there is no sidebar-corner variant.
 *
 * It takes no router dependency. Pass the current `pathname` and (optionally) the app's own link
 * component via `linkAs` (e.g. react-router's `NavLink`/`Link`, which receive `to`); without
 * `linkAs` it renders plain anchors with `href`. Styling is PDS semantic Tailwind classes only
 * (apps must `@source` this package's dist so Tailwind sees them); the font is the inherited Archivo.
 */

export interface AppHeaderLink {
  label: string;
  /** Route (or absolute URL when `external`). Query strings are ignored for active matching. */
  to: string;
  /** Any node, typically a 16px icon marked aria-hidden. */
  icon?: React.ReactNode;
  /** Match the path exactly instead of as a prefix (use for "Home"). */
  end?: boolean;
  /** Overrides path matching (e.g. items that differ only by query string). */
  active?: boolean;
  /** Opens in a new tab as a plain anchor (another product, a guide). */
  external?: boolean;
  /** Section title shown in the More menu / mobile sheet when it changes. */
  group?: string;
  /**
   * A number (unread count; 0 hides it) or `true` (a dot: something new, no count). It is announced with the
   * link: "Inbox, 3 unread". Do not put the count in `label`.
   */
  badge?: number | boolean;
  /** Replaces the spoken badge text for this link, e.g. "3 new messages". Default comes from the header's `unreadLabel` / `newLabel`. */
  badgeLabel?: string;
}

export interface AppHeaderGroup {
  label: string;
  icon?: React.ReactNode;
  /** The dropdown's links. The group trigger is "active" when any child is. */
  items: AppHeaderLink[];
}

export type AppHeaderEntry = AppHeaderLink | AppHeaderGroup;

export const isAppHeaderGroup = (e: AppHeaderEntry): e is AppHeaderGroup =>
  Array.isArray((e as AppHeaderGroup).items);

const pathOf = (to: string) => to.split(/[?#]/)[0];

/** Whether `link` is the current page for `pathname`. Exported so apps/tests share one rule. */
export function isAppHeaderLinkActive(link: AppHeaderLink, pathname: string): boolean {
  if (link.active !== undefined) return link.active;
  if (link.external) return false;
  const p = pathOf(link.to);
  if (!p) return false; // hash-only or empty target is never the current page
  if (link.end) return pathname === p;
  if (pathname === p) return true;
  return pathname.startsWith(p.endsWith('/') ? p : `${p}/`);
}

const entryActive = (e: AppHeaderEntry, pathname: string) =>
  isAppHeaderGroup(e)
    ? e.items.some((i) => isAppHeaderLinkActive(i, pathname))
    : isAppHeaderLinkActive(e, pathname);

export interface AppHeaderProps {
  /** Product key shared with `@pasipoti/product-switcher` (e.g. "classes"). Sets name + colour. */
  product?: string;
  /** Override the product name in the lockup. */
  productName?: string;
  /** Where the lockup links to. Default "/". */
  homeHref?: string;
  /** Escape hatch for the whole home link (e.g. a router `Link` around `PasipotiLogo`). */
  logo?: React.ReactNode;
  /** Primary navigation. */
  nav?: AppHeaderEntry[];
  /** Accessible name of the nav landmark. Default "Main". */
  navLabel?: string;
  moreLabel?: string;
  menuLabel?: string;
  closeLabel?: string;
  /** The first thing Tab reaches: jumps past the header to the page's <main>. */
  skipLabel?: string;
  /** Current location path, used for active states. Defaults to window.location.pathname. */
  pathname?: string;
  /** The app's own link component; receives `to`. Default is a plain anchor with `href`. */
  linkAs?: React.ElementType;
  /** Before the logo, on every width: burger, back button, Today / previous / next controls. */
  leading?: React.ReactNode;
  /** Centre of the header (a search bar): max-w-md on desktop, an icon button that opens a full-width panel on phones. */
  center?: React.ReactNode;
  /** Accessible name of the phone button that opens `center`. Default "Search". */
  centerLabel?: string;
  /** Icon for that button (a 20px node). Defaults to a magnifier. */
  centerIcon?: React.ReactNode;
  /** Right cluster, first: search, Settings, WhatsApp, credits chip... */
  actions?: React.ReactNode;
  /** Right cluster: the org switcher (before the product switcher). */
  orgSwitcher?: React.ReactNode;
  /** Right cluster: `<ProductSwitcher current="..."/>`. */
  productSwitcher?: React.ReactNode;
  /** Right cluster, always rightmost: account / user menu. */
  userMenu?: React.ReactNode;
  /** Links after the primary nav (another product's pages, a partner portal), set apart by a divider. Never folded into "More"; in the phone menu they get their own heading. */
  partnerNav?: AppHeaderEntry[];
  /** Accessible name / phone-menu heading of `partnerNav`. Default "Partners". */
  partnerNavLabel?: string;
  /** Any extra node right after the nav (a status chip, a "New" tag). */
  navExtra?: React.ReactNode;
  /** Spoken badge text for a count: "3 unread". Default `${n} unread`. */
  unreadLabel?: (count: number) => string;
  /** Spoken badge text for a dot. Default "new". */
  newLabel?: string;
  /** Stick to the top of the viewport. Default true. */
  sticky?: boolean;
  className?: string;
}

const linkBase = `h-10 pointer-coarse:h-11 px-3 inline-flex items-center gap-2 rounded-md text-button font-medium whitespace-nowrap shrink-0 ${transition} ${focusRing}`;
/* Current page is shown by a tint AND a 3px bar under it, never by colour alone. */
const linkClass = (active: boolean) =>
  `${linkBase} ${
    active
      ? 'bg-surface-selected-subtle text-fg-brand shadow-[inset_0_-3px_0_0_var(--color-stroke-brand)]'
      : 'text-fg hover:bg-surface-neutral'
  }`;
const menuFocus = 'focus-visible:outline-none! focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stroke-focused';
const menuItemClass = (active: boolean) =>
  `flex items-center gap-2 min-h-10 pointer-coarse:min-h-11 px-3 text-small ${transition} hover:bg-surface-neutral ${menuFocus} ${
    active ? 'text-fg-brand font-medium border-l-[3px] border-stroke-brand bg-surface-selected-subtle' : 'text-fg'
  }`;
const iconBtnClass = `h-11 w-11 md:h-10 md:w-10 pointer-coarse:h-11 pointer-coarse:w-11 inline-flex shrink-0 items-center justify-center rounded-md text-fg hover:bg-surface-neutral ${transition} ${focusRing}`;
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="2" />
    <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const badgeText = (n: number) => (n > 99 ? '99+' : String(n));
const hasBadge = (b: AppHeaderLink['badge']) => b === true || (typeof b === 'number' && b > 0);

/** The words a screen reader gets for a link with a badge: "Inbox, 3 unread". Undefined when there is no badge. */
function spokenName(link: AppHeaderLink, unreadLabel: (n: number) => string, newLabel: string): string | undefined {
  if (!hasBadge(link.badge)) return undefined;
  const count = typeof link.badge === 'number' ? link.badge : undefined;
  return `${link.label}, ${link.badgeLabel ?? (count !== undefined ? unreadLabel(count) : newLabel)}`;
}

/*
 * Unread badge: a count in a danger-coloured pill (14px text, so it is readable) or a plain dot. The visible mark is
 * hidden from screen readers; the link carries the spoken name ("Inbox, 3 unread", which starts with the visible label).
 */
function NavBadge({ link }: { link: AppHeaderLink }) {
  if (!hasBadge(link.badge)) return null;
  return typeof link.badge === 'number' ? (
    <span aria-hidden="true" data-nav-badge="count" className="inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-action-danger px-1.5 text-sm font-semibold leading-5 text-action-on-danger tabular-nums">
      {badgeText(link.badge)}
    </span>
  ) : (
    <span aria-hidden="true" data-nav-badge="dot" className="h-2.5 w-2.5 rounded-pill bg-action-danger" />
  );
}

/* A link rendered through the app's link component (or a plain anchor). */
interface NavAnchorProps {
  link: AppHeaderLink;
  pathname: string;
  linkAs?: React.ElementType;
  className: string;
  role?: string;
  onNavigate?: () => void;
  unreadLabel: (n: number) => string;
  newLabel: string;
}
function NavAnchor({ link, pathname, linkAs, className, role, onNavigate, unreadLabel, newLabel }: NavAnchorProps) {
  const active = isAppHeaderLinkActive(link, pathname);
  const content = (
    <>
      {link.icon}
      <span>{link.label}</span>
      <NavBadge link={link} />
    </>
  );
  const aria = spokenName(link, unreadLabel, newLabel);
  if (link.external) {
    return (
      <a href={link.to} target="_blank" rel="noreferrer" role={role} aria-label={aria} className={className} onClick={onNavigate}>
        {content}
      </a>
    );
  }
  const Comp = (linkAs ?? 'a') as React.ElementType;
  const target = linkAs ? { to: link.to } : { href: link.to };
  return (
    <Comp {...target} role={role} aria-label={aria} className={className} aria-current={active ? 'page' : undefined} onClick={onNavigate}>
      {content}
    </Comp>
  );
}

/* Entries rendered inside a menu panel (dropdown, More, mobile sheet). */
function MenuEntries({
  entries,
  pathname,
  linkAs,
  onNavigate,
  role = 'menuitem',
  unreadLabel,
  newLabel,
}: {
  entries: AppHeaderEntry[];
  pathname: string;
  linkAs?: React.ElementType;
  onNavigate: () => void;
  role?: string;
  unreadLabel: (n: number) => string;
  newLabel: string;
}) {
  const out: React.ReactNode[] = [];
  let lastGroup: string | undefined;
  entries.forEach((entry, idx) => {
    if (isAppHeaderGroup(entry)) {
      out.push(
        <div key={`h-${idx}`} role="presentation" className="px-3 pt-2 pb-1 text-caption text-fg-subtlest">
          {entry.label}
        </div>,
      );
      entry.items.forEach((l) =>
        out.push(
          <NavAnchor key={`${idx}-${l.to}`} link={l} pathname={pathname} linkAs={linkAs} role={role}
            className={menuItemClass(isAppHeaderLinkActive(l, pathname))} onNavigate={onNavigate} unreadLabel={unreadLabel} newLabel={newLabel} />,
        ),
      );
      lastGroup = undefined;
      return;
    }
    if (entry.group && entry.group !== lastGroup) {
      out.push(
        <div key={`g-${idx}`} role="presentation" className="px-3 pt-2 pb-1 text-caption text-fg-subtlest">
          {entry.group}
        </div>,
      );
    }
    lastGroup = entry.group;
    out.push(
      <NavAnchor key={`${idx}-${entry.to}`} link={entry} pathname={pathname} linkAs={linkAs} role={role}
        className={menuItemClass(isAppHeaderLinkActive(entry, pathname))} onNavigate={onNavigate} unreadLabel={unreadLabel} newLabel={newLabel} />,
    );
  });
  return <>{out}</>;
}

/* A trigger button + dropdown panel with full keyboard support (WAI menu button pattern). */
function Dropdown({
  label,
  icon,
  active,
  caret = true,
  dot,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  active: boolean;
  caret?: boolean;
  /** Something inside needs attention: a dot on the trigger, announced as `badgeText`. */
  dot?: string;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);

  const items = () =>
    Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
  const focusAt = (i: number) => {
    const list = items();
    if (list.length) list[(i + list.length) % list.length].focus();
  };

  useEffect(() => {
    if (open) enter(panelRef.current, 'pop');
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const onTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      // wait for the panel to mount
      setTimeout(() => focusAt(e.key === 'ArrowDown' ? 0 : -1), 0);
    }
  };
  const onPanelKey = (e: React.KeyboardEvent) => {
    const list = items();
    const cur = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); focusAt(cur + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusAt(cur <= 0 ? -1 : cur - 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusAt(0); }
    else if (e.key === 'End') { e.preventDefault(); focusAt(-1); }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); triggerRef.current?.focus(); }
    else if (e.key === 'Tab') { setOpen(false); }
  };

  return (
    <div className="relative shrink-0" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={dot ? `${label}, ${dot}` : undefined}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onTriggerKey}
        className={`${linkClass(active)} cursor-pointer`}
      >
        {icon}
        <span>{label}</span>
        {dot && <span aria-hidden="true" data-nav-badge="dot" className="h-2.5 w-2.5 rounded-pill bg-action-danger" />}
        {caret && <Chevron />}
      </button>
      {open && (
        <div
          id={panelId}
          ref={panelRef}
          role="menu"
          aria-label={label}
          onKeyDown={onPanelKey}
          className="absolute left-0 top-11 z-40 min-w-56 max-h-[70vh] overflow-y-auto py-1 bg-surface-overlay border border-stroke rounded-lg shadow-overlay"
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

/* Mobile menu sheet: modal dialog, Escape/backdrop close, focus trapped and restored. */
function MobileSheet({
  open,
  onClose,
  label,
  closeLabel,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  closeLabel: string;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    enter(panelRef.current, 'slide-left');
    return () => previous?.focus?.();
  }, [open]);

  if (!open) return null;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (e.key !== 'Tab') return;
    const f = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [],
    );
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden" onKeyDown={onKey}>
      <div className="absolute inset-0 bg-fg/40" aria-hidden="true" onClick={onClose} data-testid="app-header-backdrop" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="absolute inset-y-0 left-0 w-72 max-w-[85vw] flex flex-col bg-surface-overlay border-r border-stroke shadow-overlay"
      >
        <div className="h-16 shrink-0 flex items-center justify-between px-3 border-b border-stroke">
          <span className="text-small font-medium text-fg">{label}</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className={`h-11 w-11 md:h-10 md:w-10 pointer-coarse:h-11 pointer-coarse:w-11 inline-flex items-center justify-center rounded-md text-fg-subtle hover:bg-surface-neutral hover:text-fg ${transition} ${focusRing}`}
          >
            <CloseIcon />
          </button>
        </div>
        <nav aria-label={label} className="flex-1 overflow-y-auto py-2">{children}</nav>
      </div>
    </div>
  );
}

/*
 * Desktop parts are hidden with `max-*:hidden`, never `hidden md:block`: browser extensions inject their
 * own `.hidden { display: none !important }`, which removed the logo and menu for a real creator.
 */
export function AppHeader({
  product,
  productName,
  homeHref = '/',
  logo,
  nav = [],
  navLabel = 'Main',
  moreLabel = 'More',
  menuLabel = 'Menu',
  closeLabel = 'Close menu',
  skipLabel = 'Skip to content',
  pathname: pathnameProp,
  linkAs,
  leading,
  center,
  centerLabel = 'Search',
  centerIcon,
  partnerNav = [],
  partnerNavLabel = 'Partners',
  navExtra,
  unreadLabel = (n: number) => `${n} unread`,
  newLabel = 'new',
  actions,
  orgSwitcher,
  productSwitcher,
  userMenu,
  sticky = true,
  className = '',
}: AppHeaderProps) {
  const pathname =
    pathnameProp ?? (typeof window !== 'undefined' ? window.location.pathname : '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(nav.length);
  const [sheet, setSheet] = useState(false);
  const [centerOpen, setCenterOpen] = useState(false);
  const sheetId = useId();
  const centerId = useId();

  // Overflow: measure a hidden copy of the row; where layout is not measurable
  // (first paint, jsdom, display:none) every entry is shown.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const measure = measureRef.current;
    if (!wrap || !measure) return undefined;
    const compute = () => {
      const avail = wrap.clientWidth;
      const kids = Array.from(measure.children) as HTMLElement[];
      if (!avail || kids.length === 0 || kids.every((k) => k.offsetWidth === 0)) {
        setVisible(nav.length);
        return;
      }
      const widths = kids.map((k) => k.offsetWidth + 4);
      if (widths.reduce((a, b) => a + b, 0) <= avail) {
        setVisible(nav.length);
        return;
      }
      let used = 96; // room for the More button
      let n = 0;
      for (const w of widths) {
        if (used + w > avail) break;
        used += w;
        n += 1;
      }
      setVisible(Math.max(1, n));
    };
    compute();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(compute);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [nav]);

  useEffect(() => setSheet(false), [pathname]);
  useEffect(() => setCenterOpen(false), [pathname]);

  const shown = nav.slice(0, visible);
  const hidden = nav.slice(visible);
  const hiddenActive = hidden.some((e) => entryActive(e, pathname));
  const closeSheet = useCallback(() => setSheet(false), []);
  const badgeProps = { unreadLabel, newLabel };
  const groupDot = (e: AppHeaderGroup) => (e.items.some((i) => hasBadge(i.badge)) ? newLabel : undefined);

  const name = productName ?? (product ? brandFor(product)?.name : undefined);
  const homeLabel = name ? 'Pasipoti ' + name : 'Pasipoti';
  const home = logo ?? (
    <a href={homeHref} aria-label={homeLabel} className={`flex items-center shrink-0 rounded-md ${focusRing}`}>
      <PasipotiLogo product={product} name={productName} iconOnly decorative height={26} className="sm:hidden" />
      <PasipotiLogo product={product} name={productName} decorative height={24} className="max-sm:hidden" />
    </a>
  );

  return (
    <header
      className={`${sticky ? 'sticky top-0 z-40' : 'relative'} h-16 shrink-0 flex items-center gap-1.5 sm:gap-3 px-2 sm:px-4 border-b border-stroke bg-surface-raised font-sans ${className}`}
    >
      <a
        href="#main"
        onClick={(e) => {
          const main = document.querySelector('main');
          if (!main) return;
          e.preventDefault();
          main.setAttribute('tabindex', '-1');
          main.focus();
        }}
        className={`sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-surface-overlay focus:px-4 focus:py-3 focus:text-small focus:text-fg focus:shadow-overlay ${focusRing}`}
      >
        {skipLabel}
      </a>

      {leading && <div className="flex shrink-0 items-center gap-1" data-app-header-leading="">{leading}</div>}

      {nav.length > 0 && (
        <button
          type="button"
          onClick={() => setSheet(true)}
          aria-label={menuLabel}
          aria-haspopup="dialog"
          aria-expanded={sheet}
          aria-controls={sheet ? sheetId : undefined}
          className={`md:hidden -ml-1 ${iconBtnClass}`}
        >
          <MenuIcon />
        </button>
      )}

      {home}

      {nav.length > 0 ? (
        <nav aria-label={navLabel} className="relative max-md:hidden flex-1 min-w-0">
          <div ref={wrapRef} className="flex items-center gap-1 min-w-0">
            {shown.map((entry, i) =>
              isAppHeaderGroup(entry) ? (
                <Dropdown key={`${entry.label}-${i}`} label={entry.label} icon={entry.icon} active={entryActive(entry, pathname)} dot={groupDot(entry)}>
                  {(close) => (
                    <MenuEntries entries={entry.items} pathname={pathname} linkAs={linkAs} onNavigate={close} {...badgeProps} />
                  )}
                </Dropdown>
              ) : (
                <NavAnchor key={`${entry.to}-${i}`} link={entry} pathname={pathname} linkAs={linkAs}
                  className={linkClass(isAppHeaderLinkActive(entry, pathname))} {...badgeProps} />
              ),
            )}
            {hidden.length > 0 && (
              <Dropdown label={moreLabel} active={hiddenActive} dot={hidden.some((e) => (isAppHeaderGroup(e) ? e.items.some((i) => hasBadge(i.badge)) : hasBadge(e.badge))) ? newLabel : undefined}>
                {(close) => <MenuEntries entries={hidden} pathname={pathname} linkAs={linkAs} onNavigate={close} {...badgeProps} />}
              </Dropdown>
            )}
          </div>
          <div ref={measureRef} aria-hidden="true" className="absolute invisible pointer-events-none flex gap-1 h-0 overflow-hidden whitespace-nowrap" style={{ left: 0, top: 0 }}>
            {nav.map((entry, i) => (
              <span key={i} className={linkBase}>
                {entry.icon}
                <span>{entry.label}</span>
                {!isAppHeaderGroup(entry) && typeof entry.badge === 'number' && entry.badge > 0 && <span className="inline-flex h-5 min-w-5 px-1.5 text-sm">{badgeText(entry.badge)}</span>}
                {isAppHeaderGroup(entry) && <Chevron />}
              </span>
            ))}
          </div>
        </nav>
      ) : (
        <div className="flex-1" />
      )}
      {partnerNav.length > 0 && (
        <nav aria-label={partnerNavLabel} data-app-header-partner="" className="flex shrink-0 items-center gap-1 border-l border-stroke pl-2 max-md:hidden">
          {partnerNav.map((entry, i) =>
            isAppHeaderGroup(entry) ? (
              <Dropdown key={`${entry.label}-${i}`} label={entry.label} icon={entry.icon} active={entryActive(entry, pathname)} dot={groupDot(entry)}>
                {(close) => <MenuEntries entries={entry.items} pathname={pathname} linkAs={linkAs} onNavigate={close} {...badgeProps} />}
              </Dropdown>
            ) : (
              <NavAnchor key={`${entry.to}-${i}`} link={entry} pathname={pathname} linkAs={linkAs}
                className={linkClass(isAppHeaderLinkActive(entry, pathname))} {...badgeProps} />
            ),
          )}
        </nav>
      )}
      {navExtra && <div className="flex shrink-0 items-center max-md:hidden" data-app-header-nav-extra="">{navExtra}</div>}
      {nav.length > 0 && <div className="flex-1 md:hidden" />}

      {center && (
        /*
         * ONE instance of the centre content (search): inline on desktop, and on a phone it appears as a
         * panel under the header when the search button is pressed. Rendering it twice (one hidden per
         * breakpoint) put two inputs with the same id in the page and sent "/" to the hidden one.
         */
        <div
          id={centerId}
          data-app-header-center=""
          onKeyDown={(e) => {
            if (e.key === 'Escape' && centerOpen) setCenterOpen(false);
          }}
          className={
            centerOpen
              ? 'absolute inset-x-0 top-full z-30 border-b border-stroke bg-surface-raised p-3 shadow-raised md:static md:z-auto md:flex md:w-full md:max-w-md md:shrink md:min-w-48 md:justify-center md:border-0 md:bg-transparent md:p-0 md:shadow-none'
              : 'flex max-md:hidden w-full max-w-md shrink min-w-48 justify-center'
          }
        >
          <div className="w-full min-w-0">{center}</div>
        </div>
      )}
      {center && (
        <button
          type="button"
          onClick={() => setCenterOpen((v) => !v)}
          aria-label={centerLabel}
          aria-expanded={centerOpen}
          aria-controls={centerOpen ? centerId : undefined}
          className={`md:hidden ${iconBtnClass} ${centerOpen ? 'bg-surface-selected-subtle text-fg-brand' : ''}`}
        >
          {centerIcon ?? <SearchIcon />}
        </button>
      )}

      <div className="flex items-center gap-0.5 sm:gap-1 ml-auto shrink-0" data-app-header-right="">
        {actions}
        {/* Very narrow phones: the organisation shows as its initial, or the account menu falls off the screen. */}
        {orgSwitcher && <span className="contents max-[420px]:[&_.pdsos-name]:hidden">{orgSwitcher}</span>}
        {productSwitcher}
        {userMenu}
      </div>

      <div id={sheetId}>
        <MobileSheet open={sheet} onClose={closeSheet} label={menuLabel} closeLabel={closeLabel}>
          <MenuEntries
            entries={nav}
            pathname={pathname}
            linkAs={linkAs}
            onNavigate={closeSheet}
            role="link"
            {...badgeProps}
          />
          {partnerNav.length > 0 && (
            <>
              <div role="separator" className="my-2 h-px bg-stroke" />
              <div role="presentation" className="px-3 pb-1 pt-2 text-caption text-fg-subtlest">{partnerNavLabel}</div>
              <MenuEntries entries={partnerNav} pathname={pathname} linkAs={linkAs} onNavigate={closeSheet} role="link" {...badgeProps} />
            </>
          )}
          {navExtra && <div className="px-3 py-2">{navExtra}</div>}
        </MobileSheet>
      </div>
    </header>
  );
}

AppHeader.displayName = 'AppHeader';
