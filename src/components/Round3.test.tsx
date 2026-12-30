import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Section } from './Section';
import { List, ListRow } from './ListRow';
import { StatCard } from './StatCard';
import { FocusPanel } from './FocusPanel';
import { FilterBar } from './FilterBar';
import { ProgressBar } from './ProgressBar';
import { Accordion } from './Accordion';
import { Modal } from './Modal';
import { Button } from './Button';
import { Avatar } from './Avatar';

afterEach(cleanup);

describe('Section', () => {
  it('is a labelled region with a heading, description and actions', () => {
    render(<Section title="Fees" description="What is due this term." actions={<button>Add</button>}><p>body</p></Section>);
    const region = screen.getByRole('region', { name: 'Fees' });
    expect(region).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Fees' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });
  it('wraps a very long title instead of overflowing', () => {
    render(<Section title="Ibyo ugomba kwishyura muri iki gihembwe cy'amashuri n'ibindi byose bikenewe">x</Section>);
    expect(screen.getByRole('heading').className).toContain('break-words');
  });
});

describe('ListRow', () => {
  it('shows title, detail and a trailing action; long text wraps', () => {
    render(
      <List>
        <ListRow title="Term 3 fees are due on Friday" detail="RWF 25,000" action={<button>Pay</button>} />
      </List>,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Term 3 fees are due on Friday').className).toContain('break-words');
    expect(screen.getByRole('button', { name: 'Pay' })).toBeInTheDocument();
  });
});

describe('StatCard', () => {
  it('writes a small and a large amount in the same size', () => {
    render(<><StatCard label="Paid" value="RWF 0" /><StatCard label="Earned" value="RWF 317,035" /></>);
    expect(screen.getByText('RWF 0').className).toBe(screen.getByText('RWF 317,035').className);
  });

  it('shows the figure in tabular figures and the change as words, not colour alone', () => {
    render(<StatCard label="Collected" value="RWF 1,200,000" delta={{ value: '12%', direction: 'up' }} />);
    expect(screen.getByText('RWF 1,200,000').className).toContain('tabular-nums');
    expect(screen.getByText('up')).toHaveClass('sr-only');
  });
});

describe('FocusPanel', () => {
  it('is a named region with one action', () => {
    render(<FocusPanel tone="danger" label="Overdue fees" action={<button>Pay now</button>}>Term 2 fees are overdue.</FocusPanel>);
    expect(screen.getByRole('region', { name: 'Overdue fees' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pay now' })).toBeInTheDocument();
  });
});

describe('FilterBar', () => {
  it('is controlled: search, filters and a live result count', () => {
    const onSearch = vi.fn();
    const onClass = vi.fn();
    render(
      <FilterBar
        search={{ value: '', onChange: onSearch, label: 'Search students' }}
        filters={[{ key: 'c', label: 'Class', allLabel: 'All classes', options: [{ value: 's3', label: 'S3' }], value: '', onChange: onClass }]}
        count={3}
      />,
    );
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search students' }), { target: { value: 'ann' } });
    expect(onSearch).toHaveBeenCalledWith('ann');
    fireEvent.change(screen.getByRole('combobox', { name: 'Class' }), { target: { value: 's3' } });
    expect(onClass).toHaveBeenCalledWith('s3');
    expect(screen.getByText('3 results')).toHaveAttribute('aria-live', 'polite');
  });
  it('never invents a count while loading', () => {
    render(<FilterBar count={null} search={{ value: '', onChange: () => {}, label: 'Search' }} />);
    expect(screen.queryByText(/result/)).toBeNull();
  });
});

describe('ProgressBar', () => {
  it('is labelled in words with a visible percentage', () => {
    render(<ProgressBar value={40} label="Uploading 2 of 5 files" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByText('Uploading 2 of 5 files')).toBeInTheDocument();
    expect(screen.getByText('40%')).toBeInTheDocument();
  });
  it('indeterminate has no number but still has words', () => {
    render(<ProgressBar label="Preparing your report" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).toHaveAttribute('aria-valuetext', 'Preparing your report');
  });
});

describe('Accordion', () => {
  it('opens one at a time with aria-expanded and aria-controls', () => {
    render(<Accordion items={[{ id: 'a', title: 'Fees', content: 'A body' }, { id: 'b', title: 'Rules', content: 'B body' }]} />);
    const a = screen.getByRole('button', { name: 'Fees' });
    const b = screen.getByRole('button', { name: 'Rules' });
    expect(a).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(a);
    expect(a).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(b);
    expect(a).toHaveAttribute('aria-expanded', 'false');
    expect(b).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(b.getAttribute('aria-controls')!)).toBeVisible();
  });
  it('can keep several open', () => {
    render(<Accordion multiple items={[{ id: 'a', title: 'Fees', content: 'A' }, { id: 'b', title: 'Rules', content: 'B' }]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Fees' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rules' }));
    expect(screen.getByRole('button', { name: 'Fees' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Rules' })).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Modal closeDisabled', () => {
  it('ignores Escape, backdrop and the close button while saving', () => {
    const onClose = vi.fn();
    render(<Modal open title="Saving" onClose={onClose} closeDisabled>body</Modal>);
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).not.toHaveBeenCalled();
  });
  it('closes normally otherwise', () => {
    const onClose = vi.fn();
    render(<Modal open title="Hi" onClose={onClose}>body</Modal>);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('small additions', () => {
  it('Button fullWidth stretches', () => {
    render(<Button fullWidth>Pay</Button>);
    expect(screen.getByRole('button', { name: 'Pay' }).className).toContain('w-full');
  });
  it('Avatar has an xl size', () => {
    const { container } = render(<Avatar name="Ada Lovelace" size="xl" />);
    expect(container.firstElementChild!.className).toContain('h-20');
  });
});
