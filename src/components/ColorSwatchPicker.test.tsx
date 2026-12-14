import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ColorSwatchPicker } from './ColorSwatchPicker';

afterEach(cleanup);

const swatches = [
  { value: '#193059', label: 'Navy' },
  { value: 'var(--pds-fg-success)', label: 'Green' },
  { value: '#FDE32A', label: 'Yellow' },
];

describe('ColorSwatchPicker', () => {
  it('is a radiogroup with the selected swatch checked', () => {
    render(<ColorSwatchPicker label="Colour" swatches={swatches} value="#fde32a" />);
    expect(screen.getByRole('radiogroup', { name: 'Colour' })).toBeInTheDocument();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(radios[2]).toHaveAttribute('aria-checked', 'true');
    expect(radios[2]).toHaveAccessibleName('Yellow, selected');
    expect(radios[2]).toHaveAttribute('tabindex', '0');
    expect(radios[0]).toHaveAttribute('tabindex', '-1');
  });
  it('click and arrow keys select', () => {
    const onChange = vi.fn();
    render(<ColorSwatchPicker aria-label="Colour" swatches={swatches} value="#193059" onChange={onChange} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Green' }));
    expect(onChange).toHaveBeenLastCalledWith('var(--pds-fg-success)');
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Navy, selected' }), { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('#FDE32A');
  });
  it('swatch has 24px visual and 40px hit area', () => {
    render(<ColorSwatchPicker aria-label="C" swatches={swatches} />);
    const btn = screen.getAllByRole('radio')[0];
    expect(btn.className).toContain('p-2');
    expect(btn.firstElementChild?.className).toContain('h-6 w-6');
  });
  it('custom hex validates and only emits valid values', () => {
    const onChange = vi.fn();
    render(<ColorSwatchPicker aria-label="C" swatches={swatches} allowCustom onChange={onChange} />);
    const hex = screen.getByLabelText('Custom colour (hex)');
    fireEvent.change(hex, { target: { value: '#12' } });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('#RRGGBB');
    fireEvent.change(hex, { target: { value: '#123abc' } });
    expect(onChange).toHaveBeenCalledWith('#123abc');
  });
  it('required mark and error', () => {
    render(<ColorSwatchPicker label="Colour" required error="Pick one" swatches={swatches} />);
    expect(screen.getByText('(required)')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Pick one');
  });
});
