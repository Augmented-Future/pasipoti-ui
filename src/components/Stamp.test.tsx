import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Stamp } from './Stamp';
import { SuccessState } from './SuccessState';
import { Perforation } from './Perforation';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Stamp', () => {
  it('is announced by what happened and when, and the artwork is decorative', () => {
    render(<Stamp label="Enrolled" caption="7 Dec 2026" />);
    const img = screen.getByRole('img', { name: 'Enrolled, 7 Dec 2026' });
    expect(img.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uppercases the label on the arc and shrinks long labels so they still fit', () => {
    const { container, rerender } = render(<Stamp label="Paid" />);
    const arcText = () => Array.from(container.querySelectorAll('textPath')).map((n) => n.textContent);
    expect(arcText()).toContain('PAID');
    const size = () => Number(container.querySelectorAll('text')[1].getAttribute('font-size'));
    const short = size();
    rerender(<Stamp label="Wiyandikishije neza cyane" />);
    expect(size()).toBeLessThan(short);
    expect(size()).toBeGreaterThanOrEqual(7);
  });

  it('does not crash where the Web Animations API is missing (jsdom)', () => {
    expect(() => render(<Stamp label="Done" />)).not.toThrow();
  });

  it('does not animate when the user prefers reduced motion', () => {
    const animate = vi.fn();
    (HTMLElement.prototype as any).animate = animate;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} })) as any;
    render(<Stamp label="Done" />);
    expect(animate).not.toHaveBeenCalled();
    delete (HTMLElement.prototype as any).animate;
  });

  it('presses once on mount when motion is allowed', () => {
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ cancel }));
    (HTMLElement.prototype as any).animate = animate;
    (SVGElement.prototype as any).animate = animate;
    window.matchMedia = ((q: string) => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as any;
    render(<Stamp label="Done" />);
    expect(animate).toHaveBeenCalled();
    delete (HTMLElement.prototype as any).animate;
    delete (SVGElement.prototype as any).animate;
  });
});

describe('SuccessState', () => {
  it('prints PASIPOTI on the stamp by default and the given stampBrand when set', () => {
    const arc = (c: HTMLElement) => Array.from(c.querySelectorAll('textPath')).map((n) => n.textContent);
    const a = render(<SuccessState title="Paid" stampLabel="Paid" />);
    expect(arc(a.container)).toContain('PASIPOTI');
    a.unmount();
    const b = render(<SuccessState title="Paid" stampLabel="Paid" stampBrand="Rotary Kigali" />);
    expect(arc(b.container)).toContain('ROTARY KIGALI');
    expect(arc(b.container)).not.toContain('PASIPOTI');
  });

  it('Stamp and SuccessState are exported from the package entry', async () => {
    const kit = await import('../index');
    expect(kit.Stamp).toBeDefined();
    expect(kit.SuccessState).toBeDefined();
  });

  it('announces the outcome as a status with the stamp, words and actions', () => {
    render(
      <SuccessState
        title="You are enrolled in Mathematics S3"
        description="Your first lesson opens on Monday."
        stampLabel="Enrolled"
        actions={<button>Start learning</button>}
      />,
    );
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('You are enrolled in Mathematics S3');
    expect(screen.getByRole('img', { name: 'Enrolled' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start learning' })).toBeInTheDocument();
  });
});

describe('Perforation', () => {
  it('is decorative', () => {
    const { container } = render(<Perforation />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
});
