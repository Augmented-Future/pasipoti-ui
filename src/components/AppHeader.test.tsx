import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { AppHeader, isAppHeaderLinkActive, type AppHeaderEntry } from './AppHeader';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const NAV: AppHeaderEntry[] = [
  { label: 'Home', to: '/studio', end: true },
  { label: 'Courses', to: '/studio/courses' },
  {
    label: 'Audience',
    items: [
      { label: 'Roster', to: '/studio/roster' },
      { label: 'Certificates', to: '/studio/certificates' },
    ],
  },
  { label: 'Settings', to: '/studio/settings' },
];

describe('AppHeader', () => {
  it('renders the lockup, primary nav landmark and the right cluster in order', () => {
    render(
      <AppHeader
        product="classes"
        nav={NAV}
        pathname="/studio"
        actions={<button>act</button>}
        orgSwitcher={<button>org</button>}
        productSwitcher={<button>products</button>}
        userMenu={<button>user</button>}
      />,
    );
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pasipoti Classes' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    const right = document.querySelector('[data-app-header-right]') as HTMLElement;
    expect(within(right).getAllByRole('button').map((b) => b.textContent)).toEqual([
      'act', 'org', 'products', 'user',
    ]);
    // switcher cluster is the last child of the header content (right side)
    expect(screen.getByRole('banner').querySelector('[data-app-header-right]')).toBeTruthy();
  });

  it('marks the active link with aria-current and uses exact match for `end`', () => {
    const { rerender } = render(<AppHeader product="creators" nav={NAV} pathname="/studio/courses/12" />);
    expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    rerender(<AppHeader product="creators" nav={NAV} pathname="/studio" />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });

  it('group dropdown: opens, exposes menuitems, marks active group, Escape closes and refocuses', () => {
    render(<AppHeader product="creators" nav={NAV} pathname="/studio/roster" />);
    const trigger = screen.getByRole('button', { name: /Audience/ });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger.className).toContain('text-fg-brand'); // a child is the current page
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const menu = screen.getByRole('menu', { name: 'Audience' });
    const items = within(menu).getAllByRole('menuitem');
    expect(items.map((i) => i.textContent)).toEqual(['Roster', 'Certificates']);
    expect(items[0]).toHaveAttribute('aria-current', 'page');
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('group dropdown: arrow keys move focus between items', () => {
    render(<AppHeader product="creators" nav={NAV} pathname="/x" />);
    fireEvent.click(screen.getByRole('button', { name: /Audience/ }));
    const menu = screen.getByRole('menu');
    const [a, b] = within(menu).getAllByRole('menuitem');
    a.focus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(b).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(a).toHaveFocus(); // wraps
    fireEvent.keyDown(menu, { key: 'End' });
    expect(b).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(a).toHaveFocus();
  });

  it('overflow: entries that do not fit move into a More menu', () => {
    // each measured entry is 100px wide, the row is 330px wide -> room for 2 (330 - 96 More = 234 -> 2*104)
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(330);
    render(<AppHeader product="creators" nav={NAV} pathname="/studio/settings" />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Courses' })).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Settings' })).toBeNull();
    const more = within(nav).getByRole('button', { name: /More/ });
    expect(more.className).toContain('text-fg-brand'); // hidden entry is the current page
    fireEvent.click(more);
    const menu = within(nav).getByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
    expect(within(menu).getByRole('menuitem', { name: 'Roster' })).toBeInTheDocument(); // group flattened in More
  });

  it('mobile: the menu button opens a modal sheet with every entry; Escape closes it', () => {
    render(<AppHeader product="creators" nav={NAV} pathname="/studio/courses" />);
    const btn = screen.getByRole('button', { name: 'Menu' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    const dialog = screen.getByRole('dialog', { name: 'Menu' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveFocus();
    expect(within(dialog).getByRole('link', { name: 'Courses' })).toHaveAttribute('aria-current', 'page');
    expect(within(dialog).getByRole('link', { name: 'Roster' })).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('mobile sheet closes on backdrop click and on navigation click', () => {
    render(<AppHeader product="creators" nav={NAV} pathname="/studio" />);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByTestId('app-header-backdrop'));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Courses' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders through the app link component, passing `to`', () => {
    const Link = ({ to, children, ...rest }: { to: string; children?: React.ReactNode }) => (
      <a data-router-link href={to} {...rest}>{children}</a>
    );
    render(<AppHeader product="creators" nav={[{ label: 'Courses', to: '/studio/courses' }]} pathname="/" linkAs={Link} />);
    expect(document.querySelector('a[data-router-link]')).toHaveAttribute('href', '/studio/courses');
  });

  it('external links open in a new tab and are never active', () => {
    render(<AppHeader product="creators" nav={[{ label: 'Guide', to: 'https://pasipoti.com/g', external: true }]} pathname="/g" />);
    const a = screen.getByRole('link', { name: 'Guide' });
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).not.toHaveAttribute('aria-current');
  });

  it('works with no nav (auth/minimal screens): no menu button, no nav landmark', () => {
    render(<AppHeader product="classes" pathname="/" userMenu={<button>u</button>} />);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull();
    expect(screen.getByRole('button', { name: 'u' })).toBeInTheDocument();
  });

  it('uses PDS tokens only: no raw palette, hex or banned utility classes', () => {
    const { container } = render(<AppHeader product="classes" nav={NAV} pathname="/studio" />);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const html = document.body.innerHTML;
    expect(html).not.toMatch(/class="[^"]*(bg-gray|text-gray|bg-blue|text-blue|shadow-(sm|md|lg|xl)|rounded-full|--pal-)/);
    expect(html).not.toMatch(/class="[^"]*\[#/);
    expect(container.querySelector('header')?.className).toContain('bg-surface-raised');
  });
});

describe('isAppHeaderLinkActive', () => {
  it('prefix matches on segment boundaries only', () => {
    expect(isAppHeaderLinkActive({ label: 'a', to: '/a' }, '/a/b')).toBe(true);
    expect(isAppHeaderLinkActive({ label: 'a', to: '/a' }, '/ab')).toBe(false);
    expect(isAppHeaderLinkActive({ label: 'a', to: '/a?view=x' }, '/a')).toBe(true);
    expect(isAppHeaderLinkActive({ label: 'a', to: '/a', end: true }, '/a/b')).toBe(false);
    expect(isAppHeaderLinkActive({ label: 'a', to: '/a', active: false }, '/a')).toBe(false);
  });
});

describe('AppHeader slots (craft pass 3)', () => {
  it('renders `leading` before the logo', () => {
    render(<AppHeader product="classes" pathname="/" leading={<button>Back</button>} />);
    const banner = screen.getByRole('banner');
    const back = within(banner).getByRole('button', { name: 'Back' });
    const logo = within(banner).getByRole('link', { name: 'Pasipoti Classes' });
    expect(back.compareDocumentPosition(logo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('renders `center` on desktop and an icon button that opens it on phones', () => {
    render(<AppHeader product="classes" pathname="/" center={<input aria-label="Search mail" />} centerLabel="Search" />);
    expect(document.querySelector('[data-app-header-center]')).toBeTruthy();
    expect(document.querySelector('[data-app-header-center]')!.className).toContain('max-w-md');
    const btn = screen.getByRole('button', { name: 'Search' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByLabelText('Search mail')).toHaveLength(1);
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByLabelText('Search mail')).toHaveLength(1); // still ONE instance: it restyles into a panel, never duplicates
    fireEvent.keyDown(screen.getByLabelText('Search mail'), { key: 'Escape' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
  });
  it('uses the shared focus ring and 44px touch targets on links', () => {
    render(<AppHeader product="classes" nav={NAV} pathname="/studio/courses" />);
    const link = screen.getByRole('link', { name: 'Courses' });
    expect(link.className).toContain('focus-visible:ring-stroke-focused');
    expect(link.className).not.toContain('ring-action-primary/40');
    expect(link.className).toContain('pointer-coarse:h-11');
    expect(link.className).toContain('inset_0_-3px');
  });
  it('the menu button is 44px on phones and 40px from tablet up (hit area, no desktop bloat)', () => {
    render(<AppHeader product="classes" nav={NAV} pathname="/studio/courses" />);
    const btn = screen.getByRole('button', { name: /menu/i });
    expect(btn.className).toContain('h-11');
    expect(btn.className).toContain('w-11');
    expect(btn.className).toContain('md:h-10');
    expect(btn.className).toContain('pointer-coarse:h-11');
  });
});
