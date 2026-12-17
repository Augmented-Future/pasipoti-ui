import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { VisibilityPanel } from './VisibilityPanel';

afterEach(cleanup);

const panel = (props = {}) => (
  <VisibilityPanel value="public" onChange={() => {}} publicHint="Anyone can find it." privateHint="Only people you allow." {...props} />
);

describe('VisibilityPanel', () => {
  it('is a named radiogroup with the current value checked and a Selected tag in words', () => {
    render(panel());
    expect(screen.getByRole('radiogroup', { name: 'Who can see this' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Public/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Private/ })).not.toBeChecked();
    expect(screen.getByText('Selected')).toBeInTheDocument();
    expect(screen.getByText('Anyone can find it.')).toBeInTheDocument();
  });

  it('only the selected card is in the tab order', () => {
    render(panel({ value: 'private' }));
    expect(screen.getByRole('radio', { name: /Private/ })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: /Public/ })).toHaveAttribute('tabindex', '-1');
  });

  it('click on the other card calls onChange; click on the current one does not', () => {
    const onChange = vi.fn();
    render(panel({ onChange }));
    fireEvent.click(screen.getByRole('radio', { name: /Public/ }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('radio', { name: /Private/ }));
    expect(onChange).toHaveBeenCalledWith('private');
  });

  it('arrow keys move focus and choose', () => {
    const onChange = vi.fn();
    render(panel({ onChange }));
    const pub = screen.getByRole('radio', { name: /Public/ });
    pub.focus();
    fireEvent.keyDown(pub, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('private');
    expect(screen.getByRole('radio', { name: /Private/ })).toHaveFocus();
  });

  it('shows Saving on the chosen card while pending, then clears', async () => {
    let done!: () => void;
    const onChange = vi.fn(() => new Promise<void>((r) => { done = r; }));
    render(panel({ onChange }));
    fireEvent.click(screen.getByRole('radio', { name: /Private/ }));
    expect(await screen.findByText('Saving…')).toBeInTheDocument();
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-busy', 'true');
    await act(async () => { done(); });
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
  });

  it('shows the error when onChange rejects', async () => {
    render(panel({ onChange: () => Promise.reject(new Error('No network')) }));
    fireEvent.click(screen.getByRole('radio', { name: /Private/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No network');
  });

  it('renders privateExtra only while private', () => {
    const { rerender } = render(panel({ privateExtra: <p>Allow-list</p> }));
    expect(screen.queryByText('Allow-list')).not.toBeInTheDocument();
    rerender(panel({ value: 'private', privateExtra: <p>Allow-list</p> }));
    expect(screen.getByText('Allow-list')).toBeInTheDocument();
  });

  it('disabled blocks changes', () => {
    const onChange = vi.fn();
    render(panel({ onChange, disabled: true }));
    fireEvent.click(screen.getByRole('radio', { name: /Private/ }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('clears Saving under React.StrictMode (mount, cleanup, mount)', async () => {
    render(<React.StrictMode>{panel({ onChange: () => new Promise<void>((r) => setTimeout(r, 20)) })}</React.StrictMode>);
    fireEvent.click(screen.getByRole('radio', { name: /Private/ }));
    expect(await screen.findByText('Saving…')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
  });
});
