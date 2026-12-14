import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Slider } from './Slider';
import { ProgressBar } from './ProgressBar';

afterEach(cleanup);

describe('Slider', () => {
  it('is a labelled range that always shows its value in words', () => {
    render(<Slider label="Opacity" defaultValue={40} formatValue={(v) => `${v}%`} />);
    const s = screen.getByRole('slider', { name: 'Opacity' });
    expect(s).toHaveAttribute('aria-valuetext', '40%');
    expect(screen.getByText('40%')).toBeInTheDocument();
  });
  it('works uncontrolled and controlled', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Slider label="Volume" defaultValue={10} onValueChange={onValueChange} />);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '55' } });
    expect(onValueChange).toHaveBeenCalledWith(55);
    expect(screen.getByText('55')).toBeInTheDocument();
    rerender(<Slider label="Volume" value={80} onValueChange={onValueChange} />);
    expect(screen.getByText('80')).toBeInTheDocument();
  });
  it('wraps a long label and links its hint', () => {
    render(<Slider label="Ingano y'ifoto ikoreshwa mu rupapuro rw'imbere rw'urubuga" hint="Smaller loads faster" />);
    expect(screen.getByText(/Ingano/).className).toContain('break-words');
    expect(screen.getByRole('slider').getAttribute('aria-describedby')).toBeTruthy();
  });
});

describe('ProgressBar accessible name', () => {
  it('is named by its visible label', () => {
    render(<ProgressBar value={30} label="Uploading 2 of 5 files" />);
    expect(screen.getByRole('progressbar', { name: 'Uploading 2 of 5 files' })).toBeInTheDocument();
  });
});
