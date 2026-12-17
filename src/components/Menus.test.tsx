import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DropdownMenu, ContextMenu, computeMenuPosition } from './Menu';
import type { MenuEntry } from './Menu';
import { SegmentedControl } from './SegmentedControl';
import { Toolbar, ToolbarButton, ToggleButton, ToolbarSeparator } from './Toolbar';

afterEach(cleanup);

const mk = (spy = vi.fn()): MenuEntry[] => [
  { label: 'Alpha', onSelect: () => spy('a') },
  { label: 'Beta', disabled: true },
  { type: 'separator' },
  { label: 'Gamma', checkable: 'checkbox', checked: true, keepOpen: true, onSelect: () => spy('g') },
  { label: 'Delta', tone: 'danger', onSelect: () => spy('d') },
  { label: 'More', submenu: [{ label: 'Sub one', onSelect: () => spy('s1') }] },
];

describe('DropdownMenu', () => {
  it('opens, focuses first item, skips disabled, wraps, Home/End, typeahead', () => {
    render(<DropdownMenu aria-label="m" entries={mk()} trigger={<button>Open</button>} />);
    const trig = screen.getByRole('button', { name: 'Open' });
    expect(trig).toHaveAttribute('aria-haspopup', 'menu');
    fireEvent.click(trig);
    const menu = screen.getByRole('menu', { name: 'm' });
    expect(trig).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'Alpha' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(screen.getByRole('menuitemcheckbox', { name: 'Gamma' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'End' });
    expect(screen.getByRole('menuitem', { name: 'More' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(screen.getByRole('menuitem', { name: 'Alpha' })).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'd' });
    expect(screen.getByRole('menuitem', { name: 'Delta' })).toHaveFocus();
    expect(screen.getByRole('menuitemcheckbox', { name: 'Gamma' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('menuitem', { name: 'Beta' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('selects, closes and returns focus; keepOpen stays open; disabled is inert', () => {
    const spy = vi.fn();
    render(<DropdownMenu entries={mk(spy)} trigger={<button>Open</button>} />);
    const trig = screen.getByRole('button', { name: 'Open' });
    fireEvent.click(trig);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Beta' }));
    expect(screen.getByRole('menu')).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Gamma' }));
    expect(spy).toHaveBeenCalledWith('g');
    expect(screen.getByRole('menu')).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Alpha' }));
    expect(spy).toHaveBeenCalledWith('a');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trig).toHaveFocus();
  });

  it('Esc and Tab close and restore focus; click outside closes', () => {
    render(<DropdownMenu entries={mk()} trigger={<button>Open</button>} />);
    const trig = screen.getByRole('button', { name: 'Open' });
    fireEvent.click(trig);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trig).toHaveFocus();
    fireEvent.click(trig);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Tab' });
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.click(trig);
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('ArrowDown on the trigger opens; ArrowUp focuses last; render-prop trigger works', () => {
    render(<DropdownMenu entries={mk()} trigger={(api) => <button {...api}>RP</button>} />);
    const trig = screen.getByRole('button', { name: 'RP' });
    fireEvent.keyDown(trig, { key: 'ArrowUp' });
    expect(screen.getByRole('menuitem', { name: 'More' })).toHaveFocus();
  });

  it('opens a submenu with ArrowRight and closes it with ArrowLeft', () => {
    const spy = vi.fn();
    render(<DropdownMenu entries={mk(spy)} trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'End' });
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'More' }), { key: 'ArrowRight' });
    expect(screen.getAllByRole('menu')).toHaveLength(2);
    expect(screen.getByRole('menuitem', { name: 'Sub one' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Sub one' }), { key: 'ArrowLeft' });
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    expect(screen.getByRole('menuitem', { name: 'More' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'More' }), { key: 'ArrowRight' });
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sub one' }));
    expect(spy).toHaveBeenCalledWith('s1');
    expect(screen.queryByRole('menu')).toBeNull();
  });
});

describe('ContextMenu', () => {
  it('opens on contextmenu and Shift+F10', () => {
    render(<ContextMenu entries={mk()}><button>Target</button></ContextMenu>);
    const t = screen.getByRole('button', { name: 'Target' });
    fireEvent.contextMenu(t, { clientX: 10, clientY: 10 });
    expect(screen.getByRole('menu', { name: 'Context menu' })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.keyDown(t, { key: 'F10', shiftKey: true });
    expect(screen.getByRole('menu')).toBeTruthy();
  });
});

describe('computeMenuPosition', () => {
  const vp = { width: 800, height: 600 };
  it('flips above near the bottom and aligns end near the right edge', () => {
    const r = computeMenuPosition({ left: 700, top: 560, right: 780, bottom: 590 }, { width: 200, height: 200 }, vp, 'bottom-start');
    expect(r.side).toBe('top');
    expect(r.top).toBe(560 - 4 - 200);
    expect(r.left + 200).toBeLessThanOrEqual(792);
  });
  it('submenu flips left at the right edge', () => {
    const r = computeMenuPosition({ left: 600, top: 100, right: 790, bottom: 140 }, { width: 200, height: 100 }, vp, 'right-start');
    expect(r.side).toBe('left');
  });
});

describe('SegmentedControl', () => {
  const opts = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B', disabled: true }, { value: 'c', label: 'C' }];
  it('is a radiogroup; arrows select and skip disabled; roving tabindex', () => {
    const onChange = vi.fn();
    render(<SegmentedControl aria-label="g" options={opts} defaultValue="a" onChange={onChange} />);
    expect(screen.getByRole('radiogroup', { name: 'g' })).toBeTruthy();
    const a = screen.getByRole('radio', { name: 'A' });
    const c = screen.getByRole('radio', { name: 'C' });
    expect(a).toHaveAttribute('tabindex', '0');
    expect(c).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(a, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('c');
    expect(c).toHaveAttribute('aria-checked', 'true');
    expect(c).toHaveFocus();
    fireEvent.click(screen.getByRole('radio', { name: 'B' }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  it('supports icon-only aria-label and sizes', () => {
    render(<SegmentedControl aria-label="g" size="sm" fullWidth options={[{ value: 'x', icon: <i />, 'aria-label': 'List' }]} />);
    expect(screen.getByRole('radio', { name: 'List' })).toBeTruthy();
    expect(screen.getByRole('radiogroup').className).toContain('min-h-9');
  });
});

describe('Toolbar', () => {
  it('has one tab stop, arrows/Home/End move, toggle exposes aria-pressed', () => {
    const onP = vi.fn();
    render(
      <Toolbar aria-label="fmt">
        <ToggleButton aria-label="Bold" onPressedChange={onP} />
        <ToolbarSeparator />
        <ToolbarButton aria-label="Link" />
        <ToolbarButton aria-label="Off" disabled />
        <ToolbarButton aria-label="Last" />
      </Toolbar>,
    );
    expect(screen.getByRole('toolbar', { name: 'fmt' })).toBeTruthy();
    const bold = screen.getByRole('button', { name: 'Bold' });
    const link = screen.getByRole('button', { name: 'Link' });
    const last = screen.getByRole('button', { name: 'Last' });
    expect(bold).toHaveAttribute('tabindex', '0');
    expect(link).toHaveAttribute('tabindex', '-1');
    bold.focus();
    fireEvent.keyDown(bold, { key: 'ArrowRight' });
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute('tabindex', '0');
    expect(bold).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(link, { key: 'ArrowRight' });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: 'Home' });
    expect(bold).toHaveFocus();
    expect(bold).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(bold);
    expect(bold).toHaveAttribute('aria-pressed', 'true');
    expect(onP).toHaveBeenCalledWith(true);
    expect(screen.getByRole('separator')).toBeTruthy();
  });
});

describe('Toolbar late items', () => {
  it('an item added after mount joins the roving order', () => {
    function T() {
      const [more, setMore] = React.useState(false);
      return (
        <>
          <button onClick={() => setMore(true)}>add</button>
          <Toolbar aria-label="t">
            <ToolbarButton aria-label="One" />
            {more && <ToolbarButton aria-label="Two" />}
          </Toolbar>
        </>
      );
    }
    render(<T />);
    const one = screen.getByRole('button', { name: 'One' });
    expect(one).toHaveAttribute('tabindex', '0');
    fireEvent.click(screen.getByText('add'));
    const two = screen.getByRole('button', { name: 'Two' });
    expect(one).toHaveAttribute('tabindex', '0');
    expect(two).toHaveAttribute('tabindex', '-1');
    one.focus();
    fireEvent.keyDown(one, { key: 'ArrowRight' });
    expect(two).toHaveFocus();
    expect(two).toHaveAttribute('tabindex', '0');
    expect(one).toHaveAttribute('tabindex', '-1');
  });
  it('falls back to the first item when the active one is removed', () => {
    function T({ show }: { show: boolean }) {
      return <Toolbar aria-label="t"><ToolbarButton aria-label="A" />{show && <ToolbarButton aria-label="B" />}</Toolbar>;
    }
    const { rerender } = render(<T show />);
    screen.getByRole('button', { name: 'B' }).focus();
    rerender(<T show={false} />);
    expect(screen.getByRole('button', { name: 'A' })).toHaveAttribute('tabindex', '0');
  });
  it('touch targets reach 44px', () => {
    render(<Toolbar aria-label="t"><ToolbarButton aria-label="A" /></Toolbar>);
    expect(screen.getByRole('button', { name: 'A' }).className).toContain('pointer-coarse:h-11');
  });
});

describe('Menu and SegmentedControl craft', () => {
  it('menu items wrap long labels and keep a tooltip; panel uses the kit layer', () => {
    const long = 'Kwiyandikisha mu isomo ry\'imibare rya kabiri ryo mu mwaka wa gatatu';
    render(<DropdownMenu entries={[{ label: long }]} trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    const item = screen.getByRole('menuitem');
    expect(item).toHaveAttribute('title', long);
    expect(item.className).toContain('min-h-10');
    expect(item.className).toContain('pointer-coarse:min-h-12');
    expect(item.querySelector('span.break-words')).not.toBeNull();
    expect(screen.getByRole('menu').className).toContain('z-toast');
  });
  it('menu becomes a bottom sheet with a scrim on phones', () => {
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('max-width: 639px'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as any;
    try {
      render(<DropdownMenu entries={[{ label: 'Alpha' }]} trigger={<button>Open</button>} />);
      fireEvent.click(screen.getByRole('button', { name: 'Open' }));
      const menu = screen.getByRole('menu');
      expect(menu.className).toContain('fixed inset-x-0 bottom-0');
      expect(menu.className).toContain('rounded-t-xl');
      expect(document.querySelector('[data-pds-scrim]')).not.toBeNull();
      expect(screen.getByRole('menuitem').className).toContain('min-h-12');
      fireEvent.mouseDown(document.querySelector('[data-pds-scrim]')!);
      expect(screen.queryByRole('menu')).toBeNull();
    } finally {
      window.matchMedia = mm;
    }
  });
  it('segments wrap long labels, show selected with more than colour, reach 44px on touch', () => {
    const long = 'Kwiyandikisha mu isomo ry\'imibare rya kabiri ryo mu mwaka wa gatatu';
    render(<SegmentedControl aria-label="g" fullWidth defaultValue="a" options={[{ value: 'a', label: long }, { value: 'b', label: 'B' }]} />);
    const a = screen.getByRole('radio', { name: long });
    expect(a).toHaveAttribute('title', long);
    expect(a.className).toContain('ring-stroke-brand');
    expect(a.className).toContain('min-w-0');
    expect(screen.getByRole('radiogroup').className).toContain('pointer-coarse:min-h-13');
    expect(screen.getByRole('radiogroup').className).toContain('max-w-full');
  });
});


describe("DropdownMenu Escape from the trigger", () => {
  it("closes an open menu when Escape is pressed while the trigger still has focus (as after a mouse click)", () => {
    render(<DropdownMenu aria-label="More" entries={[{ id: "a", label: "Alpha", onSelect: () => {} }]} trigger={({ open: _o, ...api }) => <button {...api}>Open</button>} />);
    const trigger = screen.getByRole("button", { name: "Open" });
    fireEvent.click(trigger);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
