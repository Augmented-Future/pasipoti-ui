import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PagePreview } from './PagePreview';
import { ThumbnailCard } from './ThumbnailCard';
import { TemplateTile, BlankMark } from './TemplateTile';
import { CommandPalette } from './CommandPalette';
import { Ruler } from './Ruler';
import { GridPicker } from './GridPicker';
import { flattenMenuEntries, groupIntoSubmenus } from './menuGroups';
import type { MenuEntry } from './Menu';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('PagePreview', () => {
  it('is decorative and shows the title on a document, a grid on a sheet', () => {
    const { container, rerender } = render(<PagePreview title="Budget 2027" />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.textContent).toContain('Budget 2027');
    rerender(<PagePreview kind="sheet" title="Ignored" />);
    expect(container.textContent).not.toContain('Ignored');
    expect(container.querySelectorAll('.grid > span')).toHaveLength(24);
  });
});

describe('ThumbnailCard', () => {
  it('opens from the picture + name button and keeps the trailing action separate', () => {
    const onOpen = vi.fn();
    const onMenu = vi.fn();
    render(
      <ThumbnailCard
        preview={<PagePreview />}
        title="Term 1 parent letter"
        meta="Opened Dec 17, 2026"
        action={<button onClick={onMenu}>More</button>}
        onOpen={onOpen}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open Term 1 parent letter' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onMenu).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Opened Dec 17, 2026')).toBeInTheDocument();
  });

  it('lets the open button carry a different spoken name', () => {
    render(<ThumbnailCard preview={null} title="Plan" openLabel="Open plan in the editor" onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Open plan in the editor' })).toBeInTheDocument();
  });
});

describe('TemplateTile', () => {
  it('names the tile, shows the quiet second line, and does nothing while disabled', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <TemplateTile label="Letter" sublabel="Classic" onClick={onClick}>
        <BlankMark />
      </TemplateTile>,
    );
    expect(screen.getByText('Classic')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Letter' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <TemplateTile label="Letter" onClick={onClick} disabled>
        x
      </TemplateTile>,
    );
    expect(screen.getByRole('button', { name: 'Letter' })).toBeDisabled();
  });
});

describe('CommandPalette', () => {
  const items = [
    { id: 'a', label: 'File › Print', shortcut: 'Ctrl+P', onSelect: vi.fn() },
    { id: 'b', label: 'Tools › Word count', onSelect: vi.fn() },
    { id: 'c', label: 'View › Show word count', onSelect: vi.fn() },
  ];

  it('narrows as you type, runs the first row on Enter, after closing', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onClose = vi.fn();
    render(<CommandPalette open onClose={onClose} items={items} title="Search the menus" />);
    const box = screen.getByRole('textbox', { name: 'What do you want to do?' });
    fireEvent.change(box, { target: { value: 'word' } });
    expect(screen.getAllByRole('button', { name: /word count/i })).toHaveLength(2);
    expect(screen.queryByText('File › Print')).toBeNull();
    // fireEvent returns false when the key press was cancelled: Enter must not also reach the page behind the dialog.
    expect(fireEvent.keyDown(box, { key: 'Enter' })).toBe(false);
    expect(onClose).toHaveBeenCalled();
    expect(items[1].onSelect).not.toHaveBeenCalled();
    await act(async () => {
      vi.runAllTimers();
    });
    expect(items[1].onSelect).toHaveBeenCalledTimes(1);
  });

  it('says so when nothing matches', () => {
    render(<CommandPalette open onClose={() => {}} items={items} emptyText="No menu item matches that." />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'zzz' } });
    expect(screen.getByText('No menu item matches that.')).toBeInTheDocument();
  });
});

describe('menu grouping', () => {
  const run = () => {};
  const flat: MenuEntry[] = [
    { type: 'label', label: 'Text' },
    { label: 'Bold', onSelect: run },
    { type: 'label', label: 'Capitalisation' },
    { label: 'UPPERCASE', onSelect: run },
    { type: 'label', label: 'Font' },
    { label: 'Family', submenu: [{ label: 'Arial', onSelect: run }] },
    { type: 'label', label: 'Lists and indent' },
    { label: 'Bulleted list', onSelect: run },
    { label: 'Increase indent', onSelect: run },
    { type: 'separator', id: 's' },
    { label: 'Clear formatting', onSelect: run },
  ];
  const grouped = groupIntoSubmenus(flat, {
    Text: 'Text',
    Capitalisation: 'Text',
    Font: null,
    'Lists and indent': (e) => (/indent/i.test(String((e as { label?: unknown }).label)) ? 'Align & indent' : 'Bullets & numbering'),
  });

  it('moves headed groups into submenus, keeps null groups on top, and leaves what follows a separator alone', () => {
    const labels = grouped.map((e) => (e.type === 'separator' ? '---' : String((e as { label?: unknown }).label)));
    expect(labels).toEqual(['Text', 'Family', 'Bullets & numbering', 'Align & indent', '---', 'Clear formatting']);
    const text = grouped[0] as { submenu: MenuEntry[] };
    expect(text.submenu.map((e) => String((e as { label?: unknown }).label))).toEqual(['Bold', 'Capitalisation', 'UPPERCASE']);
  });

  it('flattens a menu tree into searchable paths, skipping greyed items', () => {
    const items = flattenMenuEntries([
      { label: 'Format', entries: grouped },
      { label: 'Edit', entries: [{ label: 'Undo', shortcut: 'Ctrl+Z', disabled: true, onSelect: run }, { label: 'Redo', onSelect: run }] },
    ]);
    const labels = items.map((i) => i.label);
    expect(labels).toContain('Format › Text › Bold');
    expect(labels).toContain('Format › Align & indent › Increase indent');
    expect(labels).toContain('Edit › Redo');
    expect(labels).not.toContain('Edit › Undo');
  });
});

describe("Ruler", () => {
  it("exposes both margins as sliders with spoken values", () => {
    render(<Ruler length={210} start={25.4} end={25.4} unit="cm" />);
    const left = screen.getByRole("slider", { name: "Left margin" });
    expect(left).toHaveAttribute("aria-valuetext", "2.54 cm");
    expect(screen.getByRole("slider", { name: "Right margin" })).toHaveAttribute("aria-valuetext", "2.54 cm");
  });

  it("moves a margin with the arrow keys, 1 mm a press and 5 mm with Shift, and commits each", () => {
    const onChange = vi.fn();
    const onCommit = vi.fn();
    render(<Ruler length={210} start={20} end={20} onChange={onChange} onCommit={onCommit} />);
    const left = screen.getByRole("slider", { name: "Left margin" });
    fireEvent.keyDown(left, { key: "ArrowRight" });
    expect(onCommit).toHaveBeenLastCalledWith({ start: 21, end: 20 });
    fireEvent.keyDown(left, { key: "ArrowLeft", shiftKey: true });
    expect(onCommit).toHaveBeenLastCalledWith({ start: 15, end: 20 });
    const right = screen.getByRole("slider", { name: "Right margin" });
    fireEvent.keyDown(right, { key: "ArrowLeft" });
    // moving the right handle left makes the right margin bigger
    expect(onCommit).toHaveBeenLastCalledWith({ start: 20, end: 21 });
  });

  it("never lets the text area get narrower than the minimum", () => {
    const onCommit = vi.fn();
    render(<Ruler length={100} start={30} end={40} minText={30} onCommit={onCommit} />);
    fireEvent.keyDown(screen.getByRole("slider", { name: "Left margin" }), { key: "ArrowRight", shiftKey: true });
    expect(onCommit).toHaveBeenLastCalledWith({ start: 30, end: 40 });
  });

  it("is read-only for a viewer: no tab stop, no change", () => {
    const onCommit = vi.fn();
    render(<Ruler length={210} start={20} end={20} disabled onCommit={onCommit} />);
    const left = screen.getByRole("slider", { name: "Left margin" });
    expect(left).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(left, { key: "ArrowRight" });
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("shows a first-line marker that moves in steps from a hanging indent to the right limit", () => {
    const onCommit = vi.fn();
    render(<Ruler length={210} start={20} end={20} indent={10} indentStep={10} firstLine={0} onFirstLineCommit={onCommit} />);
    const first = screen.getByRole("slider", { name: "First line indent" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onCommit).toHaveBeenLastCalledWith(10);
    fireEvent.keyDown(first, { key: "ArrowLeft" });
    fireEvent.keyDown(first, { key: "ArrowLeft" });
    // never left of the margin: indent 10 allows at most -10 (a hanging indent)
    expect(onCommit).toHaveBeenLastCalledWith(-10);
  });

  it("shows tab stops, removes one on Delete or double-click, and moves one with the arrow keys", () => {
    const onChange = vi.fn();
    render(<Ruler length={210} start={20} end={20} tabStops={[30, 60]} onTabStopsChange={onChange} />);
    const first = screen.getByRole("slider", { name: "Tab stop 1" });
    expect(first).toHaveAttribute("aria-valuetext", "3 cm");
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith([31, 60]);
    fireEvent.keyDown(first, { key: "Delete" });
    expect(onChange).toHaveBeenLastCalledWith([60]);
    fireEvent.doubleClick(screen.getByRole("slider", { name: "Tab stop 2" }));
    expect(onChange).toHaveBeenLastCalledWith([30]);
  });

  it("sets a tab stop's type with the keys L, C, R, D and steps it on a click", () => {
    const onKind = vi.fn();
    render(<Ruler length={210} start={20} end={20} tabStops={[30]} tabStopKinds={{ "30": "right" }} onTabStopsChange={() => undefined} onTabStopKindChange={onKind} />);
    const stop = screen.getAllByRole("slider").find((el) => el.getAttribute("aria-valuenow") === "30")!;
    expect(stop.getAttribute("aria-valuetext")).toMatch(/right/);
    fireEvent.keyDown(stop, { key: "d" });
    expect(onKind).toHaveBeenLastCalledWith(30, "decimal");
    fireEvent.keyDown(stop, { key: "C" });
    expect(onKind).toHaveBeenLastCalledWith(30, "center");
    (stop as HTMLElement).setPointerCapture = () => undefined;
    fireEvent.pointerDown(stop, { pointerId: 1 });
    fireEvent.pointerUp(stop, { pointerId: 1 });
    // a click steps right -> decimal
    expect(onKind).toHaveBeenLastCalledWith(30, "decimal");
  });

  it("adds a tab stop when the lower half of the ruler is clicked, but not the upper half", () => {
    const onChange = vi.fn();
    const { container } = render(<Ruler length={200} start={20} end={20} tabStops={[]} onTabStopsChange={onChange} />);
    const group = container.querySelector("[role=group]") as HTMLElement;
    group.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 24, right: 200, bottom: 24, x: 0, y: 0, toJSON() {} }) as DOMRect;
    fireEvent.click(group, { clientX: 70, clientY: 4 });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(group, { clientX: 70, clientY: 20 });
    expect(onChange).toHaveBeenLastCalledWith([50]);
  });

  it("has no first-line marker unless asked for one", () => {
    render(<Ruler length={210} start={20} end={20} indent={0} />);
    expect(screen.queryByRole("slider", { name: "First line indent" })).toBeNull();
  });

  it("counts inches from the left margin", () => {
    const { container } = render(<Ruler length={216} start={25.4} end={25.4} unit="in" />);
    const labels = Array.from(container.querySelectorAll("span.text-fg-subtle")).map((n) => n.textContent);
    expect(labels).toContain("1");
    expect(labels).toContain("6");
  });
});

describe("GridPicker", () => {
  it("lights up rows x columns under the pointer and picks on click", () => {
    const onPick = vi.fn();
    const { container } = render(<GridPicker onPick={onPick} />);
    const cell = container.querySelector("[data-cell=\"4x6\"]")!;
    fireEvent.pointerEnter(cell);
    expect(screen.getByText("4 × 6")).toBeInTheDocument();
    fireEvent.click(cell);
    expect(onPick).toHaveBeenCalledWith(4, 6);
  });

  it("works from the keyboard: arrows move, Enter picks, and it stays inside the grid", () => {
    const onPick = vi.fn();
    render(<GridPicker rows={5} cols={5} onPick={onPick} />);
    const grid = screen.getByRole("group", { name: "Choose a size" });
    fireEvent.keyDown(grid, { key: "ArrowDown" });
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    fireEvent.keyDown(grid, { key: "ArrowRight", });
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    expect(screen.getByText("2 × 5")).toBeInTheDocument();
    fireEvent.keyDown(grid, { key: "Enter" });
    expect(onPick).toHaveBeenCalledWith(2, 5);
  });
});

describe('Ruler indent marker', () => {
  it('shows a left-indent slider only when given an indent, and moves it one step per key', () => {
    const onIndentChange = vi.fn();
    const onIndentCommit = vi.fn();
    const { rerender } = render(<Ruler length={210} start={25} end={25} />);
    expect(screen.queryByRole('slider', { name: 'Left indent' })).toBeNull();
    rerender(<Ruler length={210} start={25} end={25} indent={10} indentStep={10} onIndentChange={onIndentChange} onIndentCommit={onIndentCommit} />);
    const marker = screen.getByRole('slider', { name: 'Left indent' });
    expect(marker).toHaveAttribute('aria-valuetext', '1 cm');
    fireEvent.keyDown(marker, { key: 'ArrowRight' });
    expect(onIndentCommit).toHaveBeenLastCalledWith(20);
    fireEvent.keyDown(marker, { key: 'ArrowLeft' });
    expect(onIndentCommit).toHaveBeenLastCalledWith(0);
  });

  it('never goes below zero or past the text area, and is inert for a viewer', () => {
    const onIndentCommit = vi.fn();
    const { rerender } = render(<Ruler length={100} start={20} end={20} minText={30} indent={0} indentStep={10} onIndentCommit={onIndentCommit} />);
    const marker = screen.getByRole('slider', { name: 'Left indent' });
    fireEvent.keyDown(marker, { key: 'ArrowLeft' });
    expect(onIndentCommit).toHaveBeenLastCalledWith(0);
    rerender(<Ruler length={100} start={20} end={20} minText={30} indent={30} indentStep={10} onIndentCommit={onIndentCommit} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Left indent' }), { key: 'ArrowRight' });
    // text area is 60 mm wide minus the 30 mm minimum = 30 mm of room
    expect(onIndentCommit).toHaveBeenLastCalledWith(30);
    onIndentCommit.mockClear();
    rerender(<Ruler length={100} start={20} end={20} indent={10} indentStep={10} disabled onIndentCommit={onIndentCommit} />);
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Left indent' }), { key: 'ArrowRight' });
    expect(onIndentCommit).not.toHaveBeenCalled();
  });
});
