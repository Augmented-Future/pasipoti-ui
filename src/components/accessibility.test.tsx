import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppHeader } from './AppHeader';
import { Card } from './Card';
import { ErrorBoundary } from './ErrorBoundary';

describe('keyboard and failure paths', () => {
  it('makes any clickable card a button', () => {
    const onClick = vi.fn();
    render(<Card onClick={onClick}>Open</Card>);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Open' }), { key: 'Enter' });
    expect(onClick).toHaveBeenCalled();
  });

  it('offers a skip link that moves focus to main', () => {
    render(<><AppHeader product="classes" /><main>Page</main></>);
    fireEvent.click(screen.getByRole('link', { name: 'Skip to content' }));
    expect(document.activeElement?.tagName).toBe('MAIN');
  });

  it('shows a way forward when a page crashes', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = (): never => { throw new Error('boom'); };
    render(<ErrorBoundary><Broken /></ErrorBoundary>);
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeTruthy();
    vi.restoreAllMocks();
  });
});
