import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { TimePicker, formatTimeText, parseTimeText } from './TimePicker';

afterEach(cleanup);

describe('time text', () => {
  it('parses forgiving input', () => {
    expect(parseTimeText('9', '24h')).toBe('09:00');
    expect(parseTimeText('930', '24h')).toBe('09:30');
    expect(parseTimeText('9.35pm', '24h')).toBe('21:35');
    expect(parseTimeText('12am', '12h')).toBe('00:00');
    expect(parseTimeText('3', '12h')).toBe('15:00');
    expect(parseTimeText('25:00', '24h')).toBeNull();
    expect(parseTimeText('9:75', '24h')).toBeNull();
  });
  it('formats 12h and 24h', () => {
    expect(formatTimeText('13:05', '12h')).toBe('1:05 PM');
    expect(formatTimeText('00:00', '12h')).toBe('12:00 AM');
    expect(formatTimeText('13:05', '24h')).toBe('13:05');
  });
});

describe('TimePicker', () => {
  it('lists times in steps and picks with the mouse', () => {
    const onChange = vi.fn();
    render(<TimePicker label="Start" step={30} onChange={onChange} />);
    const input = screen.getByRole('combobox', { name: /Start/ });
    fireEvent.focus(input);
    expect(screen.getAllByRole('option')).toHaveLength(48);
    fireEvent.mouseDown(screen.getByRole('option', { name: '09:30' }));
    expect(onChange).toHaveBeenCalledWith('09:30');
  });
  it('keyboard: arrows then Enter', () => {
    const onChange = vi.fn();
    render(<TimePicker label="Start" value="09:00" step={30} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('09:30');
  });
  it('typed entry commits on blur; invalid shows error', () => {
    const onChange = vi.fn();
    render(<TimePicker label="Start" onChange={onChange} />);
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: '9.45' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith('09:45');
    fireEvent.change(input, { target: { value: 'zz' } });
    fireEvent.blur(input);
    expect(screen.getByRole('alert')).toHaveTextContent('valid time');
  });
  it('12h display', () => {
    render(<TimePicker label="Start" value="15:30" format="12h" />);
    expect(screen.getByRole('combobox')).toHaveValue('3:30 PM');
  });
  it('after mode only lists later times with durations', () => {
    render(<TimePicker label="End" after="10:00" step={30} />);
    fireEvent.focus(screen.getByRole('combobox'));
    const opts = screen.getAllByRole('option');
    expect(opts[0]).toHaveTextContent('10:3030 min');
    expect(opts[1]).toHaveTextContent('1 hr');
  });
  it('min/max bound the list', () => {
    render(<TimePicker label="S" min="09:00" max="10:00" step={30} />);
    fireEvent.focus(screen.getByRole('combobox'));
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['09:00', '09:30', '10:00']);
  });
  it('required and error', () => {
    render(<TimePicker label="S" required error="Pick a time" />);
    expect(screen.getByText('(required)')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('TimePicker wrapperClassName', () => {
  it('sets the wrapper width', () => {
    render(<TimePicker label="From" wrapperClassName="w-32" />);
    const wrap = screen.getByText('From').closest('label')!.parentElement!;
    expect(wrap.className).toContain('w-32');
    expect(wrap.className).not.toContain('w-full');
  });
});
