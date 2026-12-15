import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Badge } from './Badge';

afterEach(cleanup);

describe('Badge', () => {
  it('renders its words with a tone', () => {
    render(<Badge tone="success">Paid</Badge>);
    const b = screen.getByText('Paid');
    expect(b.className).toContain('text-fg-success');
    expect(b.className).toContain('rounded-pill');
  });

  it('a 60-character label wraps instead of overflowing, and numbers are tabular', () => {
    const long = 'Ubutumwa bwo kwemeza ko wishyuye amafaranga y’ishuri y’igihembwe cya mbere';
    render(<Badge>{long}</Badge>);
    const c = screen.getByText(long).className;
    expect(c).toContain('max-w-full');
    expect(c).toContain('min-w-0');
    expect(c).toContain('break-words');
    expect(c).toContain('tabular-nums');
  });

  it('is never smaller than 12px', () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText('New').className).toContain('text-xs');
    expect(screen.getByText('New').className).not.toContain('text-2xs');
  });

  it('size md is 14px on phones and 12px from tablet up; the default stays 12px', () => {
    render(<><Badge size="md">Due</Badge><Badge>Paid</Badge></>);
    const md = screen.getByText('Due').className;
    expect(md).toContain('text-sm');
    expect(md).toContain('md:text-xs');
    const sm = screen.getByText('Paid').className;
    expect(sm).toContain('text-xs');
    expect(sm).not.toContain('text-sm');
  });
});
