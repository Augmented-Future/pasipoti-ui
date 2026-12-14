import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Calendar, addMonths, parseISODate, toISODate } from './Calendar';

afterEach(cleanup);

describe('Calendar helpers', () => {
  it('parses strictly and clamps month math', () => {
    expect(parseISODate('2024-02-30')).toBeNull();
    expect(parseISODate('2024-2-3')).toBeNull();
    expect(toISODate(parseISODate('2024-02-29') as Date)).toBe('2024-02-29');
    expect(toISODate(addMonths(parseISODate('2024-01-31') as Date, 1))).toBe('2024-02-29');
  });
});

describe('Calendar', () => {
  it('is a grid with Monday first and selects a day', () => {
    const onChange = vi.fn();
    render(<Calendar value="2024-05-10" defaultMonth="2024-05-01" locale="en-US" onChange={onChange} />);
    expect(screen.getByRole('grid')).toBeInTheDocument();
    const heads = screen.getAllByRole('columnheader');
    expect(heads[0]).toHaveTextContent('Mon');
    const selected = screen.getByRole('button', { name: /May 10, 2024/ });
    expect(selected).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /May 14, 2024/ }));
    expect(onChange).toHaveBeenCalledWith('2024-05-14');
  });
  it('weekStartsOn changes first column', () => {
    render(<Calendar defaultMonth="2024-05-01" locale="en-US" weekStartsOn={0} />);
    expect(screen.getAllByRole('columnheader')[0]).toHaveTextContent('Sun');
  });
  it('arrow keys, PageDown and Home/End move focus across months', () => {
    render(<Calendar value="2024-05-31" defaultMonth="2024-05-01" locale="en-US" autoFocus />);
    const d31 = screen.getByRole('button', { name: /May 31, 2024/ });
    expect(d31).toHaveFocus();
    fireEvent.keyDown(d31, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: /June 1, 2024/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowDown' });
    expect(screen.getByRole('button', { name: /June 8, 2024/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: 'PageDown' });
    expect(screen.getByRole('button', { name: /July 8, 2024/ })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: 'Home' });
    expect(screen.getByRole('button', { name: /July 8, 2024/ })).toHaveFocus(); // Mon
    fireEvent.keyDown(document.activeElement as Element, { key: 'End' });
    expect(screen.getByRole('button', { name: /July 14, 2024/ })).toHaveFocus();
  });
  it('disables days outside min/max and via predicate', () => {
    const onChange = vi.fn();
    render(<Calendar defaultMonth="2024-05-01" locale="en-US" min="2024-05-05" max="2024-05-20" isDateDisabled={(i) => i === '2024-05-10'} onChange={onChange} />);
    expect(screen.getByRole('button', { name: /May 4, 2024/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /May 21, 2024/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /May 10, 2024/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /May 10, 2024/ }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /May 6, 2024/ })).not.toBeDisabled();
  });
  it('previous / next month buttons', () => {
    render(<Calendar defaultMonth="2024-05-01" locale="en-US" />);
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByText('June 2024')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(screen.getByText('April 2024')).toBeInTheDocument();
  });
  it('marks today', () => {
    render(<Calendar />);
    expect(document.querySelector('[aria-current="date"]')).toBeTruthy();
  });
  it('range mode: two clicks, ordered', () => {
    const onRangeChange = vi.fn();
    const { rerender } = render(<Calendar mode="range" months={2} defaultMonth="2024-05-01" locale="en-US" range={{}} onRangeChange={onRangeChange} />);
    expect(screen.getAllByRole('grid')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: /May 20, 2024/ }));
    expect(onRangeChange).toHaveBeenLastCalledWith({ start: '2024-05-20', end: undefined });
    rerender(<Calendar mode="range" months={2} defaultMonth="2024-05-01" locale="en-US" range={{ start: '2024-05-20' }} onRangeChange={onRangeChange} />);
    fireEvent.click(screen.getByRole('button', { name: /May 12, 2024/ }));
    expect(onRangeChange).toHaveBeenLastCalledWith({ start: '2024-05-12', end: '2024-05-20' });
  });
});

describe('Calendar slots and modes', () => {
  it('onMonthChange fires with the first of the new month (arrows and keyboard)', () => {
    const onMonthChange = vi.fn();
    render(<Calendar value="2024-05-31" defaultMonth="2024-05-01" locale="en-US" autoFocus onMonthChange={onMonthChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(onMonthChange).toHaveBeenLastCalledWith('2024-06-01');
    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(onMonthChange).toHaveBeenLastCalledWith('2024-05-01');
    fireEvent.keyDown(screen.getByRole('button', { name: /May 31, 2024/ }), { key: 'PageDown' });
    expect(onMonthChange).toHaveBeenLastCalledWith('2024-06-01');
    expect(onMonthChange).toHaveBeenCalledTimes(3);
  });

  it('hideNav removes the arrows but keeps the month title', () => {
    render(<Calendar defaultMonth="2024-05-01" locale="en-US" hideNav />);
    expect(screen.queryByRole('button', { name: 'Next month' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Previous month' })).toBeNull();
    expect(screen.getByText('May 2024')).toBeInTheDocument();
  });

  it('compact uses 32px cells but keeps 44px on touch', () => {
    render(<Calendar defaultMonth="2024-05-01" locale="en-US" compact />);
    const day = screen.getByRole('button', { name: /May 14, 2024/ });
    expect(day.className).toContain('h-8 w-8');
    expect(day.className).toContain('pointer-coarse:h-11');
    expect(day.className).toContain('pointer-coarse:w-11');
  });

  it('default cells are 40px, 44px on touch', () => {
    render(<Calendar defaultMonth="2024-05-01" locale="en-US" />);
    const day = screen.getByRole('button', { name: /May 14, 2024/ });
    expect(day.className).toContain('h-10 w-10');
    expect(day.className).toContain('pointer-coarse:h-11');
  });

  it('renderDayExtra draws a marker and dayTitle is the tooltip and part of the accessible name', () => {
    render(
      <Calendar
        defaultMonth="2024-05-01"
        locale="en-US"
        renderDayExtra={(iso) => (iso === '2024-05-14' ? <i data-testid="dot" /> : null)}
        dayTitle={(iso) => (iso === '2024-05-14' ? '3 events' : undefined)}
      />,
    );
    const day = screen.getByRole('button', { name: /May 14, 2024, 3 events/ });
    expect(day).toHaveAttribute('title', '3 events');
    expect(day).toContainElement(screen.getByTestId('dot'));
    expect(screen.getAllByTestId('dot')).toHaveLength(1);
  });

  it('a very long dayTitle stays a tooltip, not layout', () => {
    const long = 'Umunsi mukuru w igihugu wo kwibohora, amashuri yose arafunze kandi nta masomo ahari';
    render(<Calendar defaultMonth="2024-05-01" locale="en-US" dayTitle={(iso) => (iso === '2024-05-01' ? long : undefined)} />);
    const day = screen.getByRole('button', { name: new RegExp(long) });
    expect(day).toHaveAttribute('title', long);
    expect(day.className).not.toContain('w-auto');
  });

  it('today prop marks the caller-supplied day, not the device day', () => {
    render(<Calendar defaultMonth="2024-05-01" locale="en-US" today="2024-05-20" />);
    const day = screen.getByRole('button', { name: /May 20, 2024 \(today\)/ });
    expect(day).toHaveAttribute('aria-current', 'date');
    expect(screen.getAllByRole('button').filter((b) => b.getAttribute('aria-current') === 'date')).toHaveLength(1);
  });
});
