import React, { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AppHeader } from './AppHeader';
import { SearchInput } from './SearchInput';
import { Accordion } from './Accordion';
import { FileButton } from './FileButton';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { ToastProvider, toast } from './Toast';

afterEach(cleanup);

describe('AppHeader center slot', () => {
  it('renders the centre content ONCE, so ids stay unique, even with the phone panel open', () => {
    render(<AppHeader product="mail" center={<SearchInput id="mail-search-input" placeholder="Search mail" />} />);
    expect(document.querySelectorAll('#mail-search-input')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(document.querySelectorAll('#mail-search-input')).toHaveLength(1);
  });
  it('Escape closes the phone panel', () => {
    render(<AppHeader product="mail" center={<SearchInput placeholder="Search mail" />} />);
    const opener = screen.getByRole('button', { name: 'Search' });
    fireEvent.click(opener);
    expect(opener).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });
    expect(opener).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Accordion controlled', () => {
  it('follows the open prop and reports changes', () => {
    const onOpenChange = vi.fn();
    const items = [{ id: 'a', title: 'Fees', content: 'A' }, { id: 'b', title: 'Rules', content: 'B' }];
    const { rerender } = render(<Accordion items={items} open={['a']} onOpenChange={onOpenChange} />);
    expect(screen.getByRole('button', { name: 'Fees' })).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Rules' }));
    expect(onOpenChange).toHaveBeenCalledWith(['b']);
    // still controlled: nothing changes until the parent says so
    expect(screen.getByRole('button', { name: 'Rules' })).toHaveAttribute('aria-expanded', 'false');
    rerender(<Accordion items={items} open={['b']} onOpenChange={onOpenChange} />);
    expect(screen.getByRole('button', { name: 'Rules' })).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('FileButton openerRef', () => {
  it('lets another control open the file chooser', () => {
    const clicked = vi.fn();
    const Host = () => {
      const opener = useRef<{ open: () => void } | null>(null);
      return (
        <>
          <FileButton onFiles={() => {}} openerRef={opener}>Choose</FileButton>
          <button onClick={() => opener.current?.open()}>Insert photo</button>
        </>
      );
    };
    render(<Host />);
    screen.getByTestId('file-button-input').addEventListener('click', clicked);
    fireEvent.click(screen.getByRole('button', { name: 'Insert photo' }));
    expect(clicked).toHaveBeenCalledTimes(1);
  });
});

describe('Button icon-sm', () => {
  it('is 28px with a 44px tap area and still needs a name', () => {
    render(<Button size="icon-sm" aria-label="Archive">x</Button>);
    const b = screen.getByRole('button', { name: 'Archive' });
    expect(b.className).toContain('h-7');
    expect(b.className).toContain('after:-inset-2');
  });
});

describe('EmptyState actions', () => {
  it('shows any extra action elements', () => {
    render(<EmptyState title="No contacts yet" actions={<button>Import CSV</button>} />);
    expect(screen.getByRole('button', { name: 'Import CSV' })).toBeInTheDocument();
  });
});

describe('imperative toast', () => {
  it('shows a toast from outside React once a provider is mounted', () => {
    render(<ToastProvider><p>app</p></ToastProvider>);
    act(() => {
      toast.success({ title: 'Saved from a hook' });
    });
    expect(screen.getByText('Saved from a hook')).toBeInTheDocument();
  });
  it('warns and does nothing without a provider', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(toast.info({ title: 'x' })).toBe('');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

import { Table } from './Table';
import { Breadcrumbs } from './Breadcrumbs';
import { PromptDialog } from './PromptDialog';

describe('no icon-font ligatures (the font is never loaded)', () => {
  it('Table sort, Breadcrumbs and EmptyState render SVG icons, never icon-font words', () => {
    const { container } = render(
      <>
        <Table<{ id: string; n: string }>
          caption="t"
          rows={[{ id: '1', n: 'a' }]}
          rowKey={(r) => r.id}
          columns={[{ key: 'n', header: 'Name', sortable: true }]}
          sort={{ key: 'n', direction: 'asc' }}
          onSortChange={() => {}}
        />
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Files' }]} />
        <EmptyState icon="inbox" title="Nothing here" />
      </>,
    );
    expect(container.querySelectorAll('.material-symbols-outlined')).toHaveLength(0);
    expect(container.querySelectorAll('svg').length).toBeGreaterThanOrEqual(3);
    expect(container.textContent).not.toMatch(/arrow_upward|chevron_right|unfold_more|swipe_right/);
  });
});

describe('PromptDialog', () => {
  it('shows the reason a failed submit gave, and closes itself when submit succeeds', async () => {
    const onClose = vi.fn();
    const fail = vi.fn(async () => { throw new Error('A folder named Reports already exists'); });
    const { rerender } = render(<PromptDialog open title="New folder" label="Name" initialValue="Reports" onSubmit={fail} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /OK|Confirm|Create|Save/i }));
    expect(await screen.findByText('A folder named Reports already exists')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    const ok = vi.fn(async () => {});
    rerender(<PromptDialog open title="New folder" label="Name" initialValue="Docs" onSubmit={ok} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /OK|Confirm|Create|Save/i }));
    await act(async () => {});
    expect(onClose).toHaveBeenCalled();
  });
});
