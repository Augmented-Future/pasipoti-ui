import * as React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as ui from '../index';
import { Icon, iconNames, Search, X, CalendarIcon } from './index';

describe('Icon', () => {
  it('is decorative by default with md size and fixed stroke', () => {
    const { container } = render(<Icon as={Search} />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('stroke-width')).toBe('1.75');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
  });
  it.each([['xs', '12'], ['sm', '16'], ['md', '20'], ['lg', '24']] as const)('size %s', (s, px) => {
    const { container } = render(<Icon as={X} size={s} />);
    expect(container.querySelector('svg')!.getAttribute('width')).toBe(px);
  });
  it('exposes label to assistive tech', () => {
    const { container } = render(<Icon as={Search} label="Search" />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-label')).toBe('Search');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-hidden')).toBeNull();
  });
  it('exports the curated icons without clobbering components', () => {
    expect(iconNames.length).toBeGreaterThanOrEqual(120);
    expect(new Set(iconNames).size).toBe(iconNames.length);
    expect(typeof CalendarIcon).toBe('object');
    expect(typeof (ui as Record<string, unknown>).Badge).toBe('function');
  });
});
