import React, { useState } from 'react';
import { ContextMenu as KitContextMenu } from '../../src/components/Menu';
import type { ContextMenuHandle } from '../../src/components/Menu';
import { SegmentedControl as KitSegmented } from '../../src/components/SegmentedControl';
import { Button as KitMenuButton } from '../../src/components/Button';
import {
  Button, DropdownMenu, ContextMenu, SegmentedControl, Toolbar, ToolbarButton, ToggleButton, ToolbarSeparator,
} from '../../src/index';
import type { MenuEntry } from '../../src/index';

const Glyph = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const bold = <Glyph d="M4 3h5a2.5 2.5 0 010 5H4zM4 8h6a2.5 2.5 0 010 5H4z" />;
const italic = <Glyph d="M10 3H6M10 13H6M9 3l-2 10" />;
const link = <Glyph d="M7 9a3 3 0 004 0l2-2a3 3 0 00-4-4l-1 1M9 7a3 3 0 00-4 0L3 9a3 3 0 004 4l1-1" />;
const list = <Glyph d="M6 4h7M6 8h7M6 12h7M3 4h.01M3 8h.01M3 12h.01" />;
const day = <Glyph d="M3 4h10v9H3zM3 7h10" />;

export default function MenusSection() {
  const [sort, setSort] = useState('newest');
  const [showPreview, setShowPreview] = useState(true);
  const [view, setView] = useState('week');
  const [filter, setFilter] = useState('all');
  const [bolded, setBolded] = useState(false);
  const [last, setLast] = useState('none');

  const entries: MenuEntry[] = [
    { type: 'label', label: 'Message' },
    { label: 'Reply', icon: <Glyph d="M7 4L3 8l4 4M3 8h8a3 3 0 013 3" />, shortcut: 'R', onSelect: () => setLast('reply') },
    { label: 'Forward', shortcut: 'F', onSelect: () => setLast('forward') },
    { label: 'Archive (disabled)', disabled: true },
    { type: 'separator' },
    { type: 'label', label: 'Sort by' },
    { label: 'Newest', checkable: 'radio', checked: sort === 'newest', keepOpen: true, onSelect: () => setSort('newest') },
    { label: 'Oldest', checkable: 'radio', checked: sort === 'oldest', keepOpen: true, onSelect: () => setSort('oldest') },
    { type: 'separator' },
    { label: 'Show preview', checkable: 'checkbox', checked: showPreview, keepOpen: true, onSelect: () => setShowPreview((v) => !v) },
    {
      label: 'Move to',
      submenu: [
        { label: 'Inbox', onSelect: () => setLast('inbox') },
        { label: 'Receipts', onSelect: () => setLast('receipts') },
      ],
    },
    { type: 'separator' },
    { label: 'Delete', tone: 'danger', shortcut: '#', onSelect: () => setLast('delete') },
  ];

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-fg">Dropdown menu</h2>
        <div className="flex flex-wrap items-center gap-3">
          <DropdownMenu aria-label="Message actions" entries={entries} trigger={<Button variant="secondary">Actions</Button>} />
          <DropdownMenu
            aria-label="More"
            placement="bottom-end"
            entries={entries}
            trigger={(api) => (
              <Button variant="ghost" {...api} aria-label="More options">More</Button>
            )}
          />
          <span className="text-sm text-fg-subtle">Last: {last} · sort: {sort} · preview: {String(showPreview)}</span>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-fg">Context menu</h2>
        <ContextMenu entries={entries}>
          <div tabIndex={0} className="flex h-24 items-center justify-center rounded-lg border border-dashed border-stroke bg-surface-sunken text-sm text-fg-subtle">
            Right-click, long-press, or focus and press Shift+F10
          </div>
        </ContextMenu>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-fg">Segmented control</h2>
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl aria-label="Calendar view" value={view} onChange={setView}
            options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
          <SegmentedControl size="sm" aria-label="Filter" value={filter} onChange={setFilter}
            options={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }, { value: 'starred', label: 'Starred', disabled: true }]} />
          <SegmentedControl aria-label="Layout" defaultValue="list"
            options={[{ value: 'list', icon: list, 'aria-label': 'List' }, { value: 'day', icon: day, 'aria-label': 'Grid' }]} />
          <SegmentedControl aria-label="Icon and label" defaultValue="list"
            options={[{ value: 'list', icon: list, label: 'List' }, { value: 'day', icon: day, label: 'Grid' }]} />
        </div>
        <SegmentedControl fullWidth aria-label="Full width" defaultValue="a"
          options={[{ value: 'a', label: 'Off' }, { value: 'b', label: '5s' }, { value: 'c', label: '10s' }]} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-fg">Toolbar</h2>
        <Toolbar aria-label="Formatting" className="rounded-lg border border-stroke bg-surface-raised p-1">
          <ToggleButton icon={bold} aria-label="Bold" pressed={bolded} onPressedChange={setBolded} />
          <ToggleButton icon={italic} aria-label="Italic" />
          <ToolbarSeparator />
          <ToolbarButton icon={link} aria-label="Insert link" />
          <ToolbarButton icon={list} aria-label="Bulleted list" />
          <ToolbarSeparator />
          <ToolbarButton aria-label="Disabled" icon={bold} disabled />
          <ToolbarButton>Clear formatting</ToolbarButton>
          <ToolbarButton tone="danger">Discard</ToolbarButton>
        </Toolbar>
      </section>
      <Round6MenusDemo />
    </div>
  );
}

function Round6MenusDemo() {
  const ref = React.useRef<ContextMenuHandle>(null);
  return (
    <section className="space-y-3 border-t border-stroke pt-6">
      <h2 className="text-lg font-semibold text-fg">0.3.7: context menu opened from code, segmented counts</h2>
      <KitContextMenu ref={ref} entries={[{ label: 'Rename' }, { label: 'Duplicate' }, { type: 'separator' }, { label: 'Delete', tone: 'danger' }]}>
        <KitMenuButton variant="secondary" onClick={(e) => ref.current?.openAt(e.clientX, e.clientY)}>Open the menu at this click</KitMenuButton>
      </KitContextMenu>
      <KitSegmented aria-label="Status" defaultValue="open" options={[{ value: 'open', label: 'Open', count: 12 }, { value: 'done', label: 'Done', count: 0 }, { value: 'late', label: 'Late', count: 3 }]} />
    </section>
  );
}
