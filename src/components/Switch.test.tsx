import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Switch } from './Switch';

afterEach(cleanup);

describe('Switch', () => {
  it('is role=switch named by its label', () => {
    render(<Switch label="Notifications" description="Email me" />);
    const sw = screen.getByRole('switch', { name: 'Notifications' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    expect(sw.getAttribute('aria-describedby')).toBeTruthy();
  });
  it('toggles on click and label click', () => {
    const onCheckedChange = vi.fn();
    render(<Switch label="Notifications" onCheckedChange={onCheckedChange} />);
    fireEvent.click(screen.getByRole('switch'));
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByText('Notifications'));
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
  });
  it('controlled', () => {
    render(<Switch label="X" checked />);
    fireEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });
  it('disabled does not toggle', () => {
    const fn = vi.fn();
    render(<Switch label="X" disabled onCheckedChange={fn} />);
    fireEvent.click(screen.getByRole('switch'));
    expect(fn).not.toHaveBeenCalled();
  });
  it('has solid focus ring', () => {
    render(<Switch label="X" />);
    expect(screen.getByRole('switch').className).toContain('focus-visible:ring-stroke-focused');
  });
});

describe('Switch craft pass', () => {
  const long = 'Ohereza ubutumwa kuri telefoni igihe umwana atsinzwe isuzuma ry’ishuri';
  it('takes aria-labelledby and aria-describedby from outside', () => {
    render(
      <>
        <span id="outer-label">Alerts</span>
        <span id="outer-desc">Sent by SMS</span>
        <Switch aria-labelledby="outer-label" aria-describedby="outer-desc" description="Own text" />
      </>,
    );
    const sw = screen.getByRole('switch', { name: 'Alerts' });
    const described = sw.getAttribute('aria-describedby')!;
    expect(described).toContain('outer-desc');
    expect(described.split(' ')).toHaveLength(2);
  });
  it('shows a tick in the thumb when on, so state is not colour alone', () => {
    render(<Switch label="X" defaultChecked />);
    const sw = screen.getByRole('switch');
    expect(sw.querySelector('svg')!.getAttribute('class')).toContain('opacity-100');
    fireEvent.click(sw);
    expect(sw.querySelector('svg')!.getAttribute('class')).toContain('opacity-0');
  });
  it('is 48x28 on touch and disabled is muted, not just faded', () => {
    render(<Switch label="X" disabled />);
    const sw = screen.getByRole('switch');
    expect(sw.className).toContain('pointer-coarse:w-12');
    expect(sw.className).toContain('pointer-coarse:h-7');
    expect(sw.className).not.toContain('opacity-50');
  });
  it('a 60-character label wraps', () => {
    render(<Switch label={long} description={long} />);
    expect(screen.getByText(long, { selector: 'label' }).className).toContain('break-words');
    expect(screen.getByRole('switch').parentElement!.className).toContain('min-w-0');
  });
  it("the whole row is a 44px target: the label carries the padding, not just 20px of text", () => {
    render(<Switch label="X" />);
    expect(screen.getByRole("switch").parentElement!.className).toContain("min-h-11");
    expect(screen.getByText("X", { selector: "label" }).className).toMatch(/pt-3 .*pb-3/);
  });
});
