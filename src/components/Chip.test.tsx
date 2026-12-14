import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Chip } from './Chip';

afterEach(cleanup);

describe('Chip', () => {
  it('renders label with pill radius and tone', () => {
    render(<Chip tone="danger">Bad</Chip>);
    const chip = screen.getByText('Bad').closest('[data-tone]')!;
    expect(chip.className).toContain('rounded-pill');
    expect(chip.getAttribute('data-tone')).toBe('danger');
  });
  it('remove button has an accessible name and fires', () => {
    const onRemove = vi.fn();
    render(<Chip onRemove={onRemove}>Ada</Chip>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Ada' }));
    expect(onRemove).toHaveBeenCalled();
  });
  it('clickable chip exposes pressed state', () => {
    const onClick = vi.fn();
    render(<Chip selected onClick={onClick}>Filter</Chip>);
    const b = screen.getByRole('button', { name: 'Filter' });
    expect(b).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(b);
    expect(onClick).toHaveBeenCalled();
  });
});

describe('Chip craft pass', () => {
  const long = 'Ubutumwa bwo kwemeza ko wishyuye amafaranga y’ishuri y’igihembwe cya mbere';
  it('a 60-character chip truncates with a tooltip and never forces the row wider', () => {
    render(<Chip onRemove={() => {}}>{long}</Chip>);
    const label = screen.getByText(long);
    expect(label.className).toContain('truncate');
    expect(label.className).toContain('min-w-0');
    expect(label).toHaveAttribute('title', long);
    const chip = label.closest('[data-tone]')!;
    expect(chip.className).toContain('max-w-full');
    expect(chip.className).toContain('min-w-0');
  });
  it('a clickable md chip has a 44px tap area (32px chip + 6px each side) even with a mouse', () => {
    render(<Chip onClick={() => {}}>Present</Chip>);
    expect(screen.getByRole('button', { name: 'Present' }).className).toContain('after:-inset-y-1.5');
  });
  it('the remove button has a 44px tap area on touch and a wash that works on every tone', () => {
    render(<Chip selected onRemove={() => {}}>Ada</Chip>);
    const b = screen.getByRole('button', { name: 'Remove Ada' });
    expect(b.className).toContain('pointer-coarse:after:-inset-3');
    expect(b.className).toContain('hover:bg-current/15');
    expect(b.className).not.toContain('hover:bg-surface-neutral');
  });
  it('a selected filter chip carries a tick, not colour alone; small chips grow to 14px text on touch', () => {
    const { container } = render(<Chip size="sm" selected onClick={() => {}}>Maths</Chip>);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.firstElementChild!.className).toContain('pointer-coarse:text-sm');
    expect(container.firstElementChild!.className).toContain('pointer-coarse:h-8');
  });
});
