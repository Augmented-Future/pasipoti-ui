import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { TimezoneSelect, timeZoneLabel, timeZoneOffsetLabel, listTimeZones } from './TimezoneSelect';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('time zone helpers', () => {
  it('labels with compact offset', () => {
    expect(timeZoneLabel('Africa/Kigali')).toBe('Africa/Kigali (GMT+2)');
    expect(timeZoneOffsetLabel('Asia/Kolkata')).toBe('GMT+5:30');
    expect(timeZoneLabel('America/New_York', new Date('2024-01-15T12:00:00Z'))).toBe('America/New York (GMT-5)');
  });
  it('falls back when Intl.supportedValuesOf is missing', () => {
    const orig = (Intl as any).supportedValuesOf;
    (Intl as any).supportedValuesOf = undefined;
    expect(listTimeZones()).toContain('Africa/Kigali');
    (Intl as any).supportedValuesOf = orig;
  });
});

describe('TimezoneSelect', () => {
  it('shows the current value and filters on search', () => {
    const onChange = vi.fn();
    render(<TimezoneSelect label="Zone" value="Africa/Kigali" onChange={onChange} />);
    expect(screen.getByRole('button', { name: /Zone/ })).toHaveTextContent('Africa/Kigali (GMT+2)');
    fireEvent.click(screen.getByRole('button', { name: /Zone/ }));
    const search = screen.getByRole('combobox', { name: 'Search time zones' });
    fireEvent.change(search, { target: { value: 'nairobi' } });
    const opts = screen.getAllByRole('option');
    expect(opts.map((o) => o.textContent)).toEqual(['Africa/Nairobi (GMT+3)']);
    fireEvent.keyDown(search, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('Africa/Nairobi');
  });
  it('pins the current and browser zone on top', () => {
    render(<TimezoneSelect label="Zone" value="Asia/Tokyo" />);
    fireEvent.click(screen.getByRole('button', { name: /Zone/ }));
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Asia/Tokyo');
  });
  it('shows no results text', () => {
    render(<TimezoneSelect label="Zone" value="Asia/Tokyo" />);
    fireEvent.click(screen.getByRole('button', { name: /Zone/ }));
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'zzzzqq' } });
    expect(screen.getByText('No time zones found')).toBeInTheDocument();
  });
  it('required mark and error', () => {
    render(<TimezoneSelect label="Zone" required error="Required" />);
    expect(screen.getByText('(required)')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });
});

describe('TimezoneSelect wrapperClassName', () => {
  it('sets the wrapper width', () => {
    render(<TimezoneSelect label="Zone" wrapperClassName="w-64" />);
    const wrap = screen.getByText('Zone').closest('label')!.parentElement!;
    expect(wrap.className).toContain('w-64');
    expect(wrap.className).not.toContain('w-full');
  });
});
