import React, { useEffect, useState } from 'react';
import { transition } from './motion';

/**
 * The header every product was independently reinventing.
 *
 * An audit across pasipoti-creators, pasipoti-tutor-web and Classes
 * (coucouLearnUsersWebFront) found four hand-rolled top navs, structurally
 * identical — sticky header, logo, nav items, right-side actions — but each
 * drifting slightly on height (64px vs 80px), max-width, and how the active
 * item was marked. None of that drift was intentional; it was just three
 * teams rebuilding the same header from memory.
 *
 * `TopNav` is that header, lifted from the one place it's the deliberate
 * brand standard: `CompanyNav` on the real pasipoti.com marketing site
 * (`learnershood-landing/src/components/chrome/index.tsx`). Same 64px
 * height, same `max-w-[74rem]` frame, same scroll-triggered shadow, same
 * 3px active-state bar.
 *
 * The one thing `TopNav` can't inherit from that source is its router: the
 * marketing site imports a single `Link`, but the three consumers here use
 * three different ones (react-router's `Link`, and app-specific localized
 * `Link` wrappers) — and this package takes no router dependency of its
 * own. So navigation and the logo are slots, not markup this component
 * generates: `logo` is whatever link/element the app already renders for
 * its home link, and nav items are built with `TopNavItem`, which accepts
 * an `as` prop so it can render as the caller's own `Link` while `TopNav`
 * still owns the active/inactive visual treatment — including the
 * absolutely-positioned 3px indicator bar, which is exactly the detail
 * that was quietly reimplemented a little differently in every app.
 */

const useScrolled = (threshold: number, enabled: boolean) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold, enabled]);

  return scrolled;
};

export interface TopNavProps extends Omit<React.HTMLAttributes<HTMLElement>, 'className'> {
  /** The app's own home link/logo element (e.g. `<Link to="/"><Wordmark /></Link>`). */
  logo: React.ReactNode;
  /**
   * The nav-items region, built from `TopNavItem`s. Optional — a `TopNav`
   * with just a logo and actions (e.g. a minimal auth screen header) is
   * valid, so the `<nav>` landmark is only rendered when this is passed.
   */
  navItems?: React.ReactNode;
  /** `aria-label` on the `<nav>` landmark wrapping `navItems`. */
  navAriaLabel?: string;
  /** Right-side slot: product switcher, CTA buttons, avatar menu, whatever the app needs. */
  actions?: React.ReactNode;
  /**
   * Controls the scroll-triggered shadow. Omit it and `TopNav` tracks
   * `window.scrollY` itself — that's the intended default, so consumers
   * don't each have to wire their own scroll listener. Pass a boolean only
   * if the app already tracks scroll position for other reasons and wants
   * `TopNav` to follow that instead of running a second listener.
   */
  scrolled?: boolean;
  /** Scroll distance (px) past which the shadow appears, when self-tracking. Default 8. */
  scrollThreshold?: number;
  className?: string;
}

export const TopNav: React.FC<TopNavProps> = ({
  logo,
  navItems,
  navAriaLabel = 'Main',
  actions,
  scrolled: scrolledProp,
  scrollThreshold = 8,
  className = '',
  ...rest
}) => {
  const detectedScrolled = useScrolled(scrollThreshold, scrolledProp === undefined);
  const scrolled = scrolledProp ?? detectedScrolled;

  const headerClasses = [
    'sticky top-0 z-40 bg-surface-raised border-b border-stroke transition-shadow duration-150 ease-out motion-reduce:transition-none',
    scrolled ? 'shadow-card' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={headerClasses} {...rest}>
      <div className="max-w-[74rem] mx-auto px-4 sm:px-8 h-16 flex items-center gap-4 sm:gap-8">
        <span className="shrink-0">{logo}</span>

        {navItems && (
          // overflow-y-hidden: without it the horizontal scroll container also
          // renders a vertical scrollbar inside the fixed-height header.
          <nav
            className="flex min-w-0 items-center gap-5 sm:gap-7 overflow-x-auto overflow-y-hidden h-full"
            aria-label={navAriaLabel}
          >
            {navItems}
          </nav>
        )}

        {actions && <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">{actions}</div>}
      </div>
    </header>
  );
};

TopNav.displayName = 'TopNav';

/* ────────────────────────────────────────────────────────────────────────────
 * Nav items
 * ──────────────────────────────────────────────────────────────────────────── */

interface TopNavItemOwnProps {
  /** Marks this item as the current page: `text-fg font-medium` plus the 3px bottom bar. */
  active?: boolean;
  className?: string;
  children?: React.ReactNode;
}

type PolymorphicProps<C extends React.ElementType, Props> = Props &
  Omit<React.ComponentPropsWithoutRef<C>, keyof Props | 'as'> & { as?: C };

export type TopNavItemProps<C extends React.ElementType = 'a'> = PolymorphicProps<
  C,
  TopNavItemOwnProps
>;

/**
 * A single `TopNav` item with the canonical active/inactive treatment.
 *
 * Framework-agnostic on purpose: pass `as={Link}` (react-router, a localized
 * `Link` wrapper, whatever the app already uses) along with that Link's own
 * props (`to`, etc.) and `TopNavItem` renders it, owning only the visual
 * layer — text color/weight and the absolutely-positioned 3px active bar —
 * on top of whatever element `as` resolves to. Defaults to a plain `<a>` so
 * it also works with a bare `href`.
 *
 * ```tsx
 * <TopNavItem as={Link} to="/courses" active={pathname === '/courses'}>
 *   Courses
 * </TopNavItem>
 * ```
 */
export function TopNavItem<C extends React.ElementType = 'a'>({
  as,
  active = false,
  className = '',
  children,
  ...rest
}: TopNavItemProps<C>) {
  const Component = (as || 'a') as React.ElementType;

  return (
    <Component
      aria-current={active ? 'page' : undefined}
      className={`${topNavItemClass(active)} ${className}`}
      {...rest}
    >
      {children}
      {active && <span aria-hidden="true" className={topNavActiveBarClass} />}
    </Component>
  );
}

/**
 * The classes `TopNavItem` puts on its rendered element. Exported for a
 * consumer that can't route through the `as` prop (e.g. the link is buried
 * inside another wrapper already) and has to render the element itself —
 * same escape hatch as `actionLinkClass` in `Editorial.tsx`. Pair it with
 * `topNavActiveBarClass` on a sibling `<span aria-hidden>` to reproduce the
 * active indicator; `relative` is already included so that positions
 * correctly without extra markup.
 */
export const topNavItemClass = (active: boolean) =>
  `relative flex items-center h-full shrink-0 whitespace-nowrap px-0.5 text-sm ${transition} focus-visible:outline-none! focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stroke-focused ${
    active ? 'text-fg-brand font-semibold' : 'text-fg-subtle font-medium hover:text-fg'
  }`;

/** The active-item indicator bar. See `topNavItemClass`. */
export const topNavActiveBarClass = 'absolute inset-x-0 bottom-0 h-[3px] bg-surface-brand';
