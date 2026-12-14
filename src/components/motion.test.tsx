import { afterEach, describe, expect, it, vi } from 'vitest';
import { enter, prefersReducedMotion } from './motion';

afterEach(() => {
  delete (HTMLElement.prototype as any).animate;
  vi.restoreAllMocks();
});

describe('motion', () => {
  it('plays the entrance when motion is allowed', () => {
    const animate = vi.fn(() => ({ cancel() {} }));
    (HTMLElement.prototype as any).animate = animate;
    window.matchMedia = ((q: string) => ({ matches: false })) as any;
    enter(document.createElement('div'), 'pop');
    expect(animate).toHaveBeenCalledTimes(1);
  });
  it('does nothing for reduced motion or missing elements', () => {
    const animate = vi.fn();
    (HTMLElement.prototype as any).animate = animate;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce') })) as any;
    expect(prefersReducedMotion()).toBe(true);
    expect(enter(document.createElement('div'))).toBeUndefined();
    expect(enter(null)).toBeUndefined();
    expect(animate).not.toHaveBeenCalled();
  });
});
