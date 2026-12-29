import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Table } from './Table';
import type { TableColumn } from './Table';
import { Pagination, pageRange } from './Pagination';
import { Tabs } from './Tabs';
import { Avatar, AvatarGroup, initialsOf } from './Avatar';
import { Breadcrumbs } from './Breadcrumbs';
import { PageHeader } from './PageHeader';
import { ErrorState } from './ErrorState';
import { EmptyState } from './EmptyState';
import { Spinner } from './Spinner';
import { SkeletonList } from './Skeleton';
import { Card } from './Card';
import { avatarToneIndex, AVATAR_TONES } from './Avatar';

afterEach(cleanup);

interface R { id: string; name: string }
const cols: TableColumn<R>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'id', header: 'Id' },
];
const rows: R[] = [{ id: 'a', name: 'Ann' }, { id: 'b', name: 'Bob' }];

describe('Table', () => {
  it('renders semantic table with rows', () => {
    render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} caption="People" />);
    expect(screen.getByRole('table', { name: 'People' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3);
  });
  it('sort header is a button with aria-sort and fires onSortChange', () => {
    const fn = vi.fn();
    render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} sort={{ key: 'name', direction: 'asc' }} onSortChange={fn} />);
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending');
    fireEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(fn).toHaveBeenCalledWith({ key: 'name', direction: 'desc' });
  });
  it('shows skeleton rows when loading and empty state when empty', () => {
    const { container, rerender } = render(<Table columns={cols} rows={[]} rowKey={(r) => r.id} loading loadingRows={3} />);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(3);
    rerender(<Table columns={cols} rows={[]} rowKey={(r) => r.id} empty={{ title: 'Nothing' }} />);
    expect(screen.getByText('Nothing')).toBeInTheDocument();
  });
  it('supports selection with select-all', () => {
    const Wrap = () => {
      const [sel, setSel] = useState<string[]>([]);
      return <Table columns={cols} rows={rows} rowKey={(r) => r.id} selectable selectedKeys={sel} onSelectionChange={setSel} />;
    };
    render(<Wrap />);
    const all = screen.getByRole('checkbox', { name: 'Select all rows' }) as HTMLInputElement;
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
    expect(all.indeterminate).toBe(true);
    fireEvent.click(all);
    expect(all.checked).toBe(true);
    fireEvent.click(all);
    expect(all.checked).toBe(false);
  });
  it('row click fires, density sets height', () => {
    const fn = vi.fn();
    const { container } = render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} onRowClick={fn} density="sm" />);
    fireEvent.click(screen.getByText('Ann'));
    expect(fn).toHaveBeenCalledWith(rows[0], 0);
    expect(container.querySelector('tbody tr')!.className).toContain('h-9');
  });
});

describe('Pagination', () => {
  it('builds ranges with ellipsis', () => {
    expect(pageRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageRange(5, 20)).toEqual([1, 'ellipsis-start', 4, 5, 6, 'ellipsis-end', 20]);
  });
  it('navigates and disables edges', () => {
    const fn = vi.fn();
    render(<Pagination page={1} pageCount={3} onPageChange={fn} summary="Showing 1–10 of 30" />);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(fn).toHaveBeenCalledWith(2);
    expect(screen.getByText('Showing 1–10 of 30')).toBeInTheDocument();
  });
  it('page size select', () => {
    const fn = vi.fn();
    render(<Pagination page={1} pageCount={3} onPageChange={() => {}} pageSize={10} pageSizeOptions={[10, 25]} onPageSizeChange={fn} />);
    fireEvent.change(screen.getByLabelText('Rows per page'), { target: { value: '25' } });
    expect(fn).toHaveBeenCalledWith(25);
  });
});

describe('Tabs', () => {
  const items = [
    { value: 'a', label: 'A', content: 'panel a' },
    { value: 'b', label: 'B', content: 'panel b' },
    { value: 'c', label: 'C', disabled: true },
  ];
  it('uses roving tabindex and arrow keys, skipping disabled', () => {
    render(<Tabs items={items} aria-label="t" />);
    const a = screen.getByRole('tab', { name: 'A' });
    const b = screen.getByRole('tab', { name: 'B' });
    expect(a).toHaveAttribute('aria-selected', 'true');
    expect(a).toHaveAttribute('tabindex', '0');
    expect(document.getElementById(a.getAttribute('aria-controls')!)).toHaveTextContent('panel a');
    expect(b).not.toHaveAttribute('aria-controls');
    expect(b).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(a, { key: 'ArrowRight' });
    expect(b).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('panel b');
    fireEvent.keyDown(b, { key: 'ArrowRight' });
    expect(a).toHaveAttribute('aria-selected', 'true');
  });
});

describe('Avatar', () => {
  it('computes initials and exposes name', () => {
    expect(initialsOf('amina uwase')).toBe('AU');
    expect(initialsOf('Cher')).toBe('C');
    render(<Avatar name="Amina Uwase" size="lg" />);
    const el = screen.getByRole('img', { name: 'Amina Uwase' });
    expect(el).toHaveTextContent('AU');
    expect(el.className).toContain('h-14');
  });
  it('group shows overflow', () => {
    render(<AvatarGroup max={2} avatars={[{ name: 'A B' }, { name: 'C D' }, { name: 'E F' }, { name: 'G H' }]} />);
    expect(screen.getByRole('img', { name: '2 more' })).toHaveTextContent('+2');
  });
});

describe('Breadcrumbs / PageHeader / ErrorState', () => {
  it('marks the last crumb current', () => {
    render(<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Now' }]} />);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByText('Now')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });
  it('PageHeader renders h1, description and slots', () => {
    render(<PageHeader title="Title" description="Desc" breadcrumbs={<span>crumbs</span>} actions={<button>Go</button>} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument();
    expect(screen.getByText('Desc')).toBeInTheDocument();
    expect(screen.getByText('crumbs')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument();
  });
  it('ErrorState variants, retry and details', () => {
    const fn = vi.fn();
    render(<ErrorState variant="forbidden" retry={{ label: 'Retry', onClick: fn }} detail="trace" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText("You don't have access to this")).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(fn).toHaveBeenCalled();
    expect(within(screen.getByRole('alert')).getByText('trace')).toBeInTheDocument();
  });
});

const LONG = 'Ubuyobozi bw’amashuri y’incuke n’abanza mu Karere ka Nyarugenge';

describe('craft pass 3: data', () => {
  it('Table hides a column below a breakpoint, in header, cells and loading rows', () => {
    const c: TableColumn<R>[] = [
      { key: 'name', header: 'Name' },
      { key: 'id', header: 'Id', hideBelow: 'md' },
    ];
    const { container } = render(<Table columns={c} rows={rows} rowKey={(r) => r.id} />);
    const ths = container.querySelectorAll('th');
    expect(ths[0].className).not.toContain('max-md:hidden');
    expect(ths[1].className).toContain('max-md:hidden');
    expect(container.querySelectorAll('tbody tr')[0].querySelectorAll('td')[1].className).toContain('max-md:hidden');
  });
  it('Table loading says what is loading, outside the rows', () => {
    const { container } = render(<Table columns={cols} rows={[]} rowKey={(r) => r.id} loading loadingLabel="Loading your students" />);
    expect(screen.getByRole('status', { name: 'Loading your students' })).toBeInTheDocument();
    expect(screen.getByText('Loading your students')).toBeVisible();
    expect(container.querySelectorAll('tbody tr').length).toBe(5);
  });
  it('Table empty copy is specific by default and overridable', () => {
    const { rerender } = render(<Table columns={cols} rows={[]} rowKey={(r) => r.id} />);
    expect(screen.getByText('Nothing to show yet')).toBeInTheDocument();
    rerender(<Table columns={cols} rows={[]} rowKey={(r) => r.id} empty={{ title: 'No students in this class' }} />);
    expect(screen.getByText('No students in this class')).toBeInTheDocument();
  });
  it('Table cards layout labels each cell and keeps explicit roles', () => {
    const { container } = render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} mobileLayout="cards" />);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(container.querySelector('td')!.getAttribute('data-label')).toBe('Name');
    expect(container.querySelector('tbody tr')!.className).toContain('max-sm:block');
  });
  it('Table cards mode keeps hideBelow columns as label/value lines in each card', () => {
    interface P { id: string; name: string; phone: string }
    const c: TableColumn<P>[] = [
      { key: 'name', header: 'Name' },
      { key: 'phone', header: 'Phone', hideBelow: 'md' },
      { key: 'id', header: 'Reference', hideBelow: 'sm', mobileLabel: 'Ref' },
    ];
    const long = 'Umubare wa telefone w umubyeyi wanditse mu ikayi y ishuri 0788 123 456 0788 123 457';
    const { container } = render(<Table columns={c} rows={[{ id: 'p1', name: 'Ann', phone: long }]} rowKey={(r) => r.id} mobileLayout="cards" />);
    const cells = container.querySelectorAll('tbody td');
    // Phone: hidden only between sm and md (table layout), shown below sm as "Phone: value".
    expect(cells[1].getAttribute('data-label')).toBe('Phone');
    expect(cells[1].className).toContain('sm:max-md:hidden');
    expect(cells[1].className).not.toContain('max-sm:hidden');
    expect(cells[1].className).toContain('max-sm:flex');
    expect(cells[1].className).toContain('max-sm:before:content-[attr(data-label)]');
    expect(cells[1]).toHaveTextContent(long);
    expect(cells[1].className).toContain('break-words');
    // sm columns are never hidden in cards, and use mobileLabel.
    expect(cells[2].getAttribute('data-label')).toBe('Ref');
    expect(cells[2].className).not.toContain('hidden');
    // Header follows the same rule so the table layout stays aligned.
    expect(container.querySelectorAll('th')[1].className).toContain('sm:max-md:hidden');
  });
  it('Table scroll mode still hides hideBelow columns on phones', () => {
    const c: TableColumn<R>[] = [{ key: 'name', header: 'Name' }, { key: 'id', header: 'Id', hideBelow: 'md' }];
    const { container } = render(<Table columns={c} rows={rows} rowKey={(r) => r.id} />);
    expect(container.querySelectorAll('tbody td')[1].className).toContain('max-md:hidden');
  });
  it('Table truncates long cells with a title and wraps long headers', () => {
    const long: R[] = [{ id: 'x', name: LONG }];
    const c: TableColumn<R>[] = [{ key: 'name', header: LONG, truncate: true }, { key: 'id', header: 'Id' }];
    const { container } = render(<Table columns={c} rows={long} rowKey={(r) => r.id} />);
    expect(container.querySelector('td')).toHaveAttribute('title', LONG);
    expect(container.querySelector('td')!.className).toContain('truncate');
    expect(container.querySelector('th')!.className).toContain('break-words');
  });
  it('Table pins the first column and marks the sorted column header', () => {
    const { container } = render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} sort={{ key: 'name', direction: 'desc' }} />);
    expect(container.querySelector('th')!.className).toContain('max-sm:sticky');
    expect(container.querySelector('th')!.className).toContain('text-fg-brand');
  });
  it('Table rows are 44px+ on touch', () => {
    const { container } = render(<Table columns={cols} rows={rows} rowKey={(r) => r.id} density="sm" />);
    expect(container.querySelector('tbody tr')!.className).toContain('pointer-coarse:h-11');
  });

  it('Pagination: current page filled, aria-current, phone summary, custom labels, long summary', () => {
    const { container } = render(
      <Pagination page={3} pageCount={9} onPageChange={() => undefined} summary={LONG} pageAriaLabel={(p) => `Urupapuro ${p}`} pageOfLabel={(p, n) => `Urupapuro ${p} kuri ${n}`} />,
    );
    expect(screen.getByRole('button', { name: 'Urupapuro 3' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Urupapuro 3' }).className).toContain('bg-action-primary');
    expect(screen.getByText('Urupapuro 3 kuri 9').className).toContain('sm:hidden');
    expect(screen.getByRole('button', { name: 'Urupapuro 4' }).closest('li')!.className).toContain('hidden');
    expect(screen.getByRole('button', { name: /Previous/ }).className).toContain('pointer-coarse:h-11');
    expect(container.textContent).toContain(LONG);
  });
  it('Pagination default phone summary reads Page x of y', () => {
    render(<Pagination page={2} pageCount={7} onPageChange={() => undefined} />);
    expect(screen.getByText('Page 2 of 7')).toBeInTheDocument();
  });

  it('Tabs: 44px, long labels truncate with a title, selected is bold with a 3px bar', () => {
    render(<Tabs items={[{ value: 'a', label: LONG }, { value: 'b', label: 'B' }]} aria-label="T" />);
    const tab = screen.getByRole('tab', { name: LONG });
    expect(tab).toHaveAttribute('title', LONG);
    expect(tab.className).toContain('h-11');
    expect(tab.className).toContain('border-b-[3px]');
    expect(tab.className).toContain('font-semibold');
    expect(screen.getByRole('tablist').className).toContain('overflow-x-auto');
  });

  it('Avatar tone auto is deterministic, case-insensitive and in the palette', () => {
    expect(avatarToneIndex('Amina Uwase')).toBe(avatarToneIndex('  amina   uwase '));
    expect(avatarToneIndex('Amina Uwase')).toBeLessThan(AVATAR_TONES.length);
    render(<Avatar name="Amina Uwase" tone="auto" />);
    expect(screen.getByRole('img', { name: 'Amina Uwase' }).className).toContain(AVATAR_TONES[avatarToneIndex('Amina Uwase')].split(' ')[0]);
  });
  it('Avatar default keeps the brand tint', () => {
    render(<Avatar name="Bob Stone" />);
    expect(screen.getByRole('img', { name: 'Bob Stone' }).className).toContain('bg-surface-selected-subtle');
  });

  it('Breadcrumbs: long crumb truncates with title; long trails collapse on phones and expand', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: LONG, href: '/a' },
          { label: 'Class', href: '/b' },
          { label: 'Term', href: '/c' },
          { label: LONG + ' 2' },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: LONG })).toHaveAttribute('title', LONG);
    expect(screen.getByText(LONG + ' 2')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: LONG }).closest('li')!.className).toContain('hidden');
    fireEvent.click(screen.getByRole('button', { name: 'Show full path' }));
    expect(screen.queryByRole('button', { name: 'Show full path' })).toBeNull();
  });

  it('PageHeader title breaks long words', () => {
    render(<PageHeader title={LONG} />);
    expect(screen.getByRole('heading', { level: 1 }).className).toContain('break-words');
  });

  it('ErrorState copy per variant is plain, kind and actionable', () => {
    const { rerender } = render(<ErrorState variant="not-found" />);
    expect(screen.getByText("We can't find that page")).toBeInTheDocument();
    expect(screen.getByText(/Go back, or start again/)).toBeInTheDocument();
    rerender(<ErrorState variant="server" />);
    expect(screen.getByText(/Your work is safe/)).toBeInTheDocument();
    rerender(<ErrorState variant="offline" />);
    expect(screen.getByRole('status')).toHaveTextContent("You're offline. Your work is saved here and will sync when you're back.");
    rerender(<ErrorState variant="error" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText(/Something went wrong/)).toBeNull();
  });
  it('ErrorState accepts a node icon and wraps long messages', () => {
    render(<ErrorState icon={<svg data-testid="ic" />} message={LONG} />);
    expect(screen.getByTestId('ic')).toBeInTheDocument();
    expect(screen.getByText(LONG).className).toContain('break-words');
  });

  it('EmptyState icon accepts a name or a node and draws the state art', () => {
    const { container, rerender } = render(<EmptyState icon="inbox" title="Your inbox is clear" description="New messages show up here." />);
    expect(container.querySelector('[data-state-art]')).toBeTruthy();
    expect(container.textContent).toContain('inbox');
    rerender(<EmptyState icon={<svg data-testid="n" />} title={LONG} />);
    expect(screen.getByTestId('n')).toBeInTheDocument();
    expect(screen.getByText(LONG).className).toContain('break-words');
    rerender(<EmptyState title="No icon" />);
    expect(container.querySelector('[data-state-art]')).toBeNull();
  });

  it('Spinner: labelled, tones, and stops spinning for reduced motion', () => {
    const { container, rerender } = render(<Spinner label="Loading your courses" />);
    expect(screen.getByRole('status', { name: 'Loading your courses' })).toBeInTheDocument();
    expect(screen.getByText('Loading your courses')).toBeVisible();
    expect(container.querySelector('span[aria-hidden]')!.className).toContain('border-t-action-primary');
    expect(container.querySelector('span[aria-hidden]')!.className).toContain('motion-reduce:animate-none');
    rerender(<Spinner tone="inverse" />);
    expect(container.querySelector('span[aria-hidden]')!.className).toContain('border-t-fg-inverse');
  });
  it('SkeletonList shows words when labelled', () => {
    render(<SkeletonList label="Loading your messages" count={2} />);
    expect(screen.getByRole('status', { name: 'Loading your messages' })).toBeInTheDocument();
    expect(screen.getByText('Loading your messages')).toBeVisible();
  });

  it('Card: selected shows a marker; hoverable + onClick is a keyboard button', () => {
    const fn = vi.fn();
    render(<Card hoverable selected onClick={fn}>Hi</Card>);
    const card = screen.getByRole('button');
    expect(card.className).toContain('inset_3px');
    fireEvent.keyDown(card, { key: 'Enter' });
    fireEvent.click(card);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(card).toHaveAttribute('aria-pressed', 'true');
  });
});
