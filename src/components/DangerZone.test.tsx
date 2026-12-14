import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DangerZone } from './DangerZone';
import { Alert } from './Alert';

afterEach(cleanup);

describe('DangerZone', () => {
  it('is a labelled section with a heading, description and one danger action', () => {
    const fn = vi.fn();
    render(<DangerZone title="Delete this class" description="This cannot be undone." action={{ label: 'Delete class', onClick: fn }} />);
    const region = screen.getByRole('region', { name: 'Delete this class' });
    expect(region.className).toContain('border-stroke-danger');
    expect(screen.getByRole('heading', { level: 3, name: 'Delete this class' })).toBeInTheDocument();
    expect(screen.getByText('This cannot be undone.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete class' }));
    expect(fn).toHaveBeenCalled();
  });
  it('disabled action does not fire; long text wraps; 44px on touch', () => {
    const fn = vi.fn();
    const long = 'Gusiba iri shuri ryose hamwe n’amanota yaryo yose n’abanyeshuri baryo';
    render(<DangerZone title={long} headingLevel={2} action={{ label: 'Delete', onClick: fn, disabled: true }} />);
    expect(screen.getByRole('heading', { level: 2 }).className).toContain('break-words');
    const b = screen.getByRole('button', { name: 'Delete' });
    expect(b.className).toContain('pointer-coarse:h-11');
    fireEvent.click(b);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe('Alert as an inline notice', () => {
  it('accepts tone as an alias of variant, with title and action', () => {
    render(<Alert tone="warning" title="Storage almost full" action={<button>Upgrade</button>}>You have used 95%.</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Storage almost full');
    expect(screen.getByRole('button', { name: 'Upgrade' })).toBeInTheDocument();
  });
  it('variant wins over tone and the default is info', () => {
    const { rerender } = render(<Alert variant="danger" tone="success">x</Alert>);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    rerender(<Alert>y</Alert>);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
