import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Checkbox } from './Checkbox';

afterEach(cleanup);

describe('Checkbox', () => {
  it('has an accessible name and toggles', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Agree" description="Terms" onChange={onChange} />);
    const cb = screen.getByRole('checkbox', { name: /Agree/ });
    fireEvent.click(cb);
    expect(onChange).toHaveBeenCalled();
    expect(cb).toBeChecked();
    expect(cb.getAttribute('aria-describedby')).toBeTruthy();
  });
  it('indeterminate sets DOM property', () => {
    render(<Checkbox label="All" indeterminate />);
    const cb = screen.getByRole('checkbox') as HTMLInputElement;
    expect(cb.indeterminate).toBe(true);
    expect(cb).toHaveAttribute('aria-checked', 'mixed');
  });
  it('error and disabled', () => {
    render(<Checkbox label="Agree" error="Required" disabled />);
    const cb = screen.getByRole('checkbox');
    expect(cb).toBeDisabled();
    expect(cb).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });
  it('is a 20px control in a 40px row with solid focus ring', () => {
    render(<Checkbox label="Agree" />);
    const cb = screen.getByRole('checkbox');
    expect(cb.className).toContain('h-5');
    expect(cb.className).toContain('focus-visible:ring-stroke-focused');
    expect(cb.closest('label')!.className).toContain('min-h-10');
  });
});

describe('Checkbox craft pass', () => {
  const long = 'Ndemera ko nasomye amabwiriza yose y’ishuri n’uburyo bwo kwishyura';
  it('a 60-character label and description wrap (min-w-0, break-words)', () => {
    render(<Checkbox label={long} description={long} />);
    expect(screen.getByText(long, { selector: 'span.font-medium' }).className).toContain('break-words');
    const label = screen.getByRole('checkbox').closest('label')!;
    expect(label.className).toContain('min-w-0');
    expect(label.className).toContain('items-start');
  });
  it('the tick draws itself (dash offset transition) and is hidden when unchecked', () => {
    render(<Checkbox label="Agree" />);
    const path = screen.getByRole('checkbox').parentElement!.querySelector('path[pathLength]')!;
    expect(path.getAttribute('class')).toContain('[stroke-dashoffset:1]');
    expect(path.closest('svg')!.getAttribute('class')).toContain('peer-checked:[&_path]:[stroke-dashoffset:0]');
    expect(path.getAttribute('class')).toContain('duration-150');
    expect(path.getAttribute('class')).toContain('motion-reduce:transition-none');
  });
  it('is 24px on touch and bare mode gets a 44px hit area', () => {
    render(<Checkbox aria-label="row" bare />);
    const cb = screen.getByRole('checkbox');
    expect(cb.className).toContain('pointer-coarse:h-6');
    expect(cb.closest('label')!.className).toContain('pointer-coarse:p-2.5');
  });
});

describe('Checkbox accent colour', () => {
  it('sets the colour as a CSS variable and uses it for the checked fill, never a raw colour class', () => {
    render(<Checkbox label="Work" color="#0f766e" defaultChecked />);
    const cb = screen.getByRole('checkbox', { name: 'Work' });
    expect(cb.style.getPropertyValue('--cb-color')).toBe('#0f766e');
    expect(cb.className).toContain('checked:bg-(--cb-color)');
    expect(cb.className).not.toContain('#0f766e');
    expect(cb.className).not.toContain('checked:bg-action-primary');
  });

  it('without colour keeps the brand fill', () => {
    render(<Checkbox label="Plain" />);
    const cb = screen.getByRole('checkbox');
    expect(cb.className).toContain('checked:bg-action-primary');
    expect(cb.style.getPropertyValue('--cb-color')).toBe('');
  });

  it('tick is white on a dark colour and dark on a light colour', () => {
    const { rerender } = render(<Checkbox label="A" color="#0f766e" />);
    expect(screen.getByTestId('checkbox-tick').getAttribute('class')).toContain('text-action-on-primary');
    rerender(<Checkbox label="A" color="#fde32a" />);
    expect(screen.getByTestId('checkbox-tick').getAttribute('class')).toContain('text-fg');
    rerender(<Checkbox label="A" color="hsl(50, 95%, 60%)" />);
    expect(screen.getByTestId('checkbox-tick').getAttribute('class')).toContain('text-fg');
    rerender(<Checkbox label="A" color="rgb(20, 30, 90)" />);
    expect(screen.getByTestId('checkbox-tick').getAttribute('class')).toContain('text-action-on-primary');
  });

  it('draws an outlined tick for a colour it cannot read', () => {
    render(<Checkbox label="A" color="var(--cal-colour)" />);
    expect(screen.getByTestId('checkbox-tick').querySelectorAll('path')).toHaveLength(2);
  });

  it('keeps the user style, toggling and a long label wrapping', () => {
    const long = 'Kalendari y ishuri ry ibanze rya Kigali Nyarugenge n ibikorwa byaryo byose by umwaka';
    render(<Checkbox label={long} color="#123456" style={{ marginTop: 2 }} />);
    const cb = screen.getByRole('checkbox', { name: long });
    expect(cb.style.marginTop).toBe('2px');
    fireEvent.click(cb);
    expect(cb).toBeChecked();
    expect(screen.getByText(long).className).toContain('break-words');
  });
});
