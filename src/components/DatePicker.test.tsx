import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DatePicker, DateRangePicker, formatDateText, parseDateText } from './DatePicker';

afterEach(cleanup);

describe('date text', () => {
  it('formats and parses by locale order', () => {
    expect(formatDateText('2024-11-25', 'en-GB')).toBe('25/11/2024');
    expect(formatDateText('2024-11-25', 'en-US')).toBe('11/25/2024');
    expect(parseDateText('25/11/2024', 'en-GB')).toBe('2024-11-25');
    expect(parseDateText('11/25/2024', 'en-US')).toBe('2024-11-25');
    expect(parseDateText('2024-11-25', 'en-US')).toBe('2024-11-25');
    expect(parseDateText('31/02/2024', 'en-GB')).toBeNull();
    expect(parseDateText('abc', 'en-GB')).toBeNull();
  });
});

describe('DatePicker', () => {
  it('commits typed date on blur', () => {
    const onChange = vi.fn();
    render(<DatePicker label="Due" locale="en-GB" onChange={onChange} />);
    const input = screen.getByLabelText('Due');
    fireEvent.change(input, { target: { value: '5/6/2024' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith('2024-06-05');
    expect(input).toHaveValue('05/06/2024');
  });
  it('shows an error for invalid and out-of-range text', () => {
    render(<DatePicker label="Due" locale="en-GB" min="2024-06-01" onChange={() => {}} />);
    const input = screen.getByLabelText('Due');
    fireEvent.change(input, { target: { value: '99/99/2024' } });
    fireEvent.blur(input);
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid date');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    fireEvent.change(input, { target: { value: '01/05/2024' } });
    fireEvent.blur(input);
    expect(screen.getByRole('alert')).toHaveTextContent('not available');
  });
  it('required and optional marks, hint', () => {
    const { rerender } = render(<DatePicker label="A" required hint="Pick one" />);
    expect(screen.getByText('(required)')).toBeInTheDocument();
    expect(screen.getByText('Pick one')).toBeInTheDocument();
    rerender(<DatePicker label="A" optional />);
    expect(screen.getByText('(optional)')).toBeInTheDocument();
  });
  it('opens the calendar, picks a day, closes', () => {
    const onChange = vi.fn();
    render(<DatePicker label="Due" locale="en-US" value="2024-05-10" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /May 15, 2024/ }));
    expect(onChange).toHaveBeenCalledWith('2024-05-15');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('clear button empties the value', () => {
    const onChange = vi.fn();
    render(<DatePicker label="Due" locale="en-US" value="2024-05-10" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenCalledWith('');
  });
  it('sm size is 32px', () => {
    const { container } = render(<DatePicker label="x" size="sm" />);
    expect(container.querySelector('.h-8')).toBeTruthy();
  });
});

describe('DateRangePicker', () => {
  it('picks a range from the two-month calendar', () => {
    const onChange = vi.fn();
    render(<DateRangePicker label="Period" locale="en-US" value={{ start: '2024-05-01' }} onChange={onChange} presets={[{ label: 'May', range: { start: '2024-05-01', end: '2024-05-31' } }]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose date' }));
    expect(screen.getAllByRole('grid')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'May' }));
    expect(onChange).toHaveBeenCalledWith({ start: '2024-05-01', end: '2024-05-31' });
  });
  it('rejects an end before the start', () => {
    render(<DateRangePicker label="Period" locale="en-GB" value={{ start: '2024-05-10' }} onChange={() => {}} />);
    const end = screen.getByLabelText('End date');
    fireEvent.change(end, { target: { value: '01/05/2024' } });
    fireEvent.blur(end);
    expect(screen.getByRole('alert')).toHaveTextContent('before start');
  });
});

describe('wrapperClassName', () => {
  it('DatePicker: width class replaces w-full on the wrapper, className still lands there', () => {
    render(<DatePicker label="Starts" wrapperClassName="w-48" className="mt-2" />);
    const wrap = screen.getByText('Starts').closest('label')!.parentElement!;
    expect(wrap.className).toContain('w-48');
    expect(wrap.className).toContain('mt-2');
    expect(wrap.className).not.toContain('w-full');
  });
  it('DatePicker: stays full width without one', () => {
    render(<DatePicker label="Starts" />);
    expect(screen.getByText('Starts').closest('label')!.parentElement!.className).toContain('w-full');
  });
  it('DateRangePicker takes it too', () => {
    render(<DateRangePicker label="Period" wrapperClassName="max-w-sm" />);
    const wrap = screen.getByRole('group', { name: /Period/ });
    expect(wrap.className).toContain('max-w-sm');
    expect(wrap.className).not.toContain('w-full');
  });
});
