import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Select } from './Select';

afterEach(cleanup);

const opts = [
  { value: 'a', label: 'Option A' },
  { value: 'b', label: 'Option B' },
];

describe('Select', () => {
  it('keeps the options API and reports the chosen value', () => {
    const onChange = vi.fn();
    render(<Select aria-label="Pick" options={opts} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Pick'), { target: { value: 'b' } });
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('placeholder is a disabled hint; emptyLabel is a real pickable option with value ""', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Select aria-label="Grade" options={opts} placeholder="Choose" value="" />);
    expect((screen.getByRole('option', { name: 'Choose' }) as HTMLOptionElement).disabled).toBe(true);
    rerender(<Select aria-label="Grade" options={opts} emptyLabel="Any grade" value="a" onChange={onChange} />);
    const empty = screen.getByRole('option', { name: 'Any grade' }) as HTMLOptionElement;
    expect(empty.value).toBe('');
    expect(empty.disabled).toBe(false);
    fireEvent.change(screen.getByLabelText('Grade'), { target: { value: '' } });
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('renders grouped options under optgroups, keeping ungrouped ones', () => {
    render(
      <Select
        aria-label="School"
        options={[
          { value: 'x', label: 'Alone' },
          { value: 'p1', label: 'P1', group: 'Primary' },
          { value: 's1', label: 'S1', group: 'Secondary' },
          { value: 'p2', label: 'P2', group: 'Primary' },
        ]}
      />,
    );
    const groups = screen.getAllByRole('group');
    expect(groups.map((g) => g.getAttribute('label'))).toEqual(['Primary', 'Secondary']);
    expect(groups[0].querySelectorAll('option')).toHaveLength(2);
    expect(screen.getByRole('option', { name: 'Alone' }).parentElement!.tagName).toBe('SELECT');
  });

  it('supports title, required and aria-required from outside', () => {
    const { rerender } = render(<Select aria-label="One" options={opts} title="Pick one" required />);
    const sel = screen.getByLabelText('One');
    expect(sel).toHaveAttribute('title', 'Pick one');
    expect(sel).toBeRequired();
    expect(sel).toHaveAttribute('aria-required', 'true');
    rerender(<Select aria-label="One" options={opts} aria-required="true" />);
    expect(screen.getByLabelText('One')).toHaveAttribute('aria-required', 'true');
  });

  it('wrapperClassName replaces w-full so callers can size the field', () => {
    const { container } = render(<Select aria-label="w" options={opts} wrapperClassName="w-48" />);
    const wrap = container.firstElementChild as HTMLElement;
    expect(wrap.className).toContain('w-48');
    expect(wrap.className).not.toContain('w-full');
  });

  it('a 60-character option is cut with an ellipsis, not overflowed; 16px on touch', () => {
    const long = 'Ubutumwa bwo kwemeza ko wishyuye amafaranga y’ishuri y’igihembwe cya mbere';
    render(<Select aria-label="long" options={[{ value: 'l', label: long }]} value="l" />);
    const sel = screen.getByLabelText('long');
    expect(sel.className).toContain('truncate');
    expect(sel.className).toContain('min-w-0');
    expect(sel.className).toContain('pointer-coarse:text-base');
    expect(sel.className).toContain('pointer-coarse:h-12');
  });
});

describe('Select tone', () => {
  it('colours the closed field for a state, and leaves an ordinary field alone', () => {
    const opts = [{ value: 'a', label: 'Draft' }, { value: 'b', label: 'Published' }];
    const { rerender } = render(<Select options={opts} value="b" aria-label="State" tone="success" />);
    const el = screen.getByRole('combobox', { name: 'State' });
    expect(el.className).toContain('bg-surface-success-subtle');
    expect(el.className).toContain('text-fg-success');
    expect(el.className).not.toContain('bg-surface-raised');
    rerender(<Select options={opts} value="b" aria-label="State" />);
    expect(screen.getByRole('combobox', { name: 'State' }).className).toContain('bg-surface-raised');
  });
});
