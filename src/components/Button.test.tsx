import React from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

afterEach(cleanup);

describe('Button as a link', () => {
  it('asChild renders the child anchor with button classes, keeps href, adds no role', () => {
    render(
      <Button asChild variant="secondary">
        <a href="/classes">Open classes</a>
      </Button>,
    );
    const a = screen.getByRole('link', { name: 'Open classes' });
    expect(a.tagName).toBe('A');
    expect(a).toHaveAttribute('href', '/classes');
    expect(a).not.toHaveAttribute('role');
    expect(a.className).toContain('border-stroke-brand');
    expect(a.className).toContain('min-h-10');
    expect(a.className).toContain('pointer-coarse:min-h-12');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('asChild icon size uses the square 40px (44px touch) box and needs a name', () => {
    render(
      <Button asChild size="icon" variant="ghost">
        <a href="/next" aria-label="Next page">
          <svg aria-hidden="true" />
        </a>
      </Button>,
    );
    const a = screen.getByRole('link', { name: 'Next page' });
    expect(a.className).toContain('h-10 w-10');
    expect(a.className).toContain('pointer-coarse:h-11');
  });

  it('keeps the child className and merges the forwarded ref', () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(
      <Button asChild ref={ref} className="extra">
        <a href="/x" className="mine">
          Go
        </a>
      </Button>,
    );
    const a = screen.getByRole('link');
    expect(a.className).toContain('mine');
    expect(a.className).toContain('extra');
    expect(ref.current).toBe(a);
  });

  it('href renders an anchor and places icons around the label', () => {
    render(
      <Button href="https://example.org" target="_blank" rel="noreferrer" leftIcon={<i data-testid="l" />}>
        Read more
      </Button>,
    );
    const a = screen.getByRole('link', { name: 'Read more' });
    expect(a).toHaveAttribute('href', 'https://example.org');
    expect(a).toHaveAttribute('target', '_blank');
    expect(screen.getByTestId('l')).toBeInTheDocument();
  });

  it('a disabled link is aria-disabled, out of the tab order and does not fire onClick', () => {
    const onClick = vi.fn();
    render(
      <Button asChild disabled onClick={onClick}>
        <a href="/x">Locked</a>
      </Button>,
    );
    const a = screen.getByText('Locked');
    expect(a).toHaveAttribute('aria-disabled', 'true');
    expect(a).toHaveAttribute('tabindex', '-1');
    fireEvent.click(a);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('a loading link keeps its label, shows the spinner and blocks clicks', () => {
    const onClick = vi.fn();
    render(
      <Button asChild isLoading onClick={onClick}>
        <a href="/x">Saving</a>
      </Button>,
    );
    expect(screen.getByText('Saving')).toBeInTheDocument();
    expect(screen.getByTestId('button-spinner')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Saving'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('an enabled link calls both the caller and the child onClick', () => {
    const a1 = vi.fn();
    const a2 = vi.fn();
    render(
      <Button asChild onClick={a1}>
        <a href="#x" onClick={a2}>
          Go
        </a>
      </Button>,
    );
    fireEvent.click(screen.getByText('Go'));
    expect(a1).toHaveBeenCalledTimes(1);
    expect(a2).toHaveBeenCalledTimes(1);
  });

  it('wraps a long label instead of clipping', () => {
    const long = 'Reba amasomo yose yanditswe n abarimu bacu muri iki gihembwe cyose';
    render(
      <Button asChild>
        <a href="/x">{long}</a>
      </Button>,
    );
    const a = screen.getByRole('link');
    expect(a.className).toContain('max-w-full');
    expect(a.className).toContain('min-h-10');
    expect(a.className).not.toContain('whitespace-nowrap');
    expect(a).toHaveTextContent(long);
  });

  it('plain buttons still work', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('Button ghost-danger', () => {
  it('has red text, transparent fill, red-tint hover', () => {
    render(<Button variant="ghost-danger">Remove</Button>);
    const b = screen.getByRole('button', { name: 'Remove' });
    expect(b.className).toContain('text-fg-danger');
    expect(b.className).toContain('bg-transparent');
    expect(b.className).toContain('hover:bg-surface-danger-subtle');
    expect(b.className).toContain('focus-visible');
  });

  it('works as an icon button and as a link', () => {
    render(
      <>
        <Button variant="ghost-danger" size="icon" aria-label="Remove guest" />
        <Button asChild variant="ghost-danger">
          <a href="/del">Remove link</a>
        </Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Remove guest' }).className).toContain('h-10 w-10');
    expect(screen.getByRole('link', { name: 'Remove link' }).className).toContain('text-fg-danger');
  });
});
