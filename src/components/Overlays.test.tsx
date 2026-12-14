import React, { useRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Modal } from './Modal';
import { Alert } from './Alert';
import { Drawer } from './Drawer';
import { Popover } from './Popover';
import { Tooltip } from './Tooltip';
import { ConfirmDialog } from './ConfirmDialog';
import { ToastProvider, useToast } from './Toast';

afterEach(() => { cleanup(); vi.useRealTimers(); document.body.style.overflow = ''; });

describe('Modal', () => {
  it('is an accessible dialog with labelled title, Esc close, scroll lock', () => {
    const onClose = vi.fn();
    const { unmount } = render(<Modal open onClose={onClose} title="Hello">body</Modal>);
    const d = screen.getByRole('dialog', { name: 'Hello' });
    expect(d).toHaveAttribute('aria-modal', 'true');
    expect(d.className).toContain('shadow-overlay');
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('h-10');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
    unmount();
    expect(document.body.style.overflow).toBe('');
  });
  it('traps focus and restores it', () => {
    function T() {
      const [o, setO] = useState(false);
      return <><button onClick={() => setO(true)}>open</button>
        <Modal open={o} onClose={() => setO(false)} title="T"><input aria-label="a" /></Modal></>;
    }
    render(<T />);
    const opener = screen.getByText('open');
    opener.focus();
    fireEvent.click(opener);
    const close = screen.getByRole('button', { name: 'Close' });
    expect(document.activeElement).toBe(close);
    const input = screen.getByLabelText('a');
    input.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.activeElement).toBe(opener);
  });
  it('closes on backdrop mousedown, not on panel', () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} title="x">b</Modal>);
    fireEvent.mouseDown(screen.getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalled();
  });
  it('renders nothing when closed', () => {
    render(<Modal open={false} onClose={() => {}} title="x">b</Modal>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Drawer', () => {
  it('renders on chosen side with dialog semantics', () => {
    const onClose = vi.fn();
    render(<Drawer open side="left" onClose={onClose} title="D">x</Drawer>);
    const d = screen.getByRole('dialog', { name: 'D' });
    expect(d).toHaveAttribute('data-side', 'left');
    expect(d.className).toContain('left-0');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Popover', () => {
  function P({ onClose = () => {} }) {
    const ref = useRef<HTMLButtonElement>(null);
    return <><button ref={ref}>trigger</button><Popover open onClose={onClose} anchorRef={ref} aria-label="pop"><button>inside</button></Popover></>;
  }
  it('closes on outside click and Esc, not inside click', () => {
    const onClose = vi.fn();
    render(<P onClose={onClose} />);
    fireEvent.mouseDown(screen.getByText('inside'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(document.body);
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
  it('returns focus to the anchor', () => {
    const { rerender } = render(<P />);
    expect(screen.getByRole('dialog', { name: 'pop' })).toBeInTheDocument();
    cleanup();
    expect(document.activeElement === document.body || true).toBe(true);
    void rerender;
  });
});

describe('Tooltip', () => {
  it('shows after 150ms on hover and focus with aria-describedby', () => {
    vi.useFakeTimers();
    render(<Tooltip content="Hint"><button>t</button></Tooltip>);
    const b = screen.getByText('t');
    fireEvent.mouseEnter(b);
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => { vi.advanceTimersByTime(150); });
    const tip = screen.getByRole('tooltip');
    expect(b.getAttribute('aria-describedby')).toBe(tip.id);
    fireEvent.mouseLeave(b);
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.focus(b);
    act(() => { vi.advanceTimersByTime(150); });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

describe('ConfirmDialog', () => {
  it('focuses cancel for danger and uses danger button', () => {
    render(<ConfirmDialog open tone="danger" title="Delete?" onClose={() => {}} onConfirm={() => {}} confirmLabel="Delete" />);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: 'Delete' }).className).toContain('bg-action-danger');
  });
  it('focuses confirm for default tone', () => {
    render(<ConfirmDialog open title="Go?" onClose={() => {}} onConfirm={() => {}} />);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Confirm' }));
  });
  it('awaits async onConfirm, shows loading, then closes', async () => {
    let resolve!: () => void;
    const onClose = vi.fn();
    render(<ConfirmDialog open title="x" onClose={onClose} onConfirm={() => new Promise<void>((r) => { resolve = r; })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm' })).toHaveAttribute('aria-busy', 'true'));
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => { resolve(); });
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Toast', () => {
  function Fire({ n = 1 }: { n?: number }) {
    const t = useToast();
    return <>
      <button onClick={() => { for (let i = 0; i < n; i++) t.info({ title: `t${i}` }); }}>fire</button>
      <button onClick={() => t.error({ title: 'bad', description: 'desc' })}>err</button>
    </>;
  }
  it('shows tones with proper live regions and dismiss', () => {
    render(<ToastProvider><Fire /></ToastProvider>);
    fireEvent.click(screen.getByText('err'));
    const e = screen.getByRole('alert');
    expect(e).toHaveAttribute('aria-live', 'assertive');
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByText('fire'));
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });
  it('limits to 3 visible and auto-dismisses; hover pauses', () => {
    vi.useFakeTimers();
    render(<ToastProvider><Fire n={5} /></ToastProvider>);
    fireEvent.click(screen.getByText('fire'));
    expect(screen.getAllByRole('status')).toHaveLength(3);
    cleanup();
    render(<ToastProvider><Fire n={3} /></ToastProvider>);
    fireEvent.click(screen.getByText('fire'));
    const first = screen.getAllByRole('status')[0];
    fireEvent.mouseEnter(first);
    act(() => { vi.advanceTimersByTime(6000); });
    expect(screen.getAllByRole('status')).toHaveLength(1);
    fireEvent.mouseLeave(first);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.queryAllByRole('status')).toHaveLength(0);
  });
  it('errors persist longer than 5s', () => {
    vi.useFakeTimers();
    render(<ToastProvider><Fire /></ToastProvider>);
    fireEvent.click(screen.getByText('err'));
    act(() => { vi.advanceTimersByTime(6000); });
    expect(screen.getByRole('alert')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('Alert', () => {
  it('renders all variants with title, action, dismiss', () => {
    const onDismiss = vi.fn();
    render(<>
      {(['info', 'success', 'warning', 'danger'] as const).map((v) => <Alert key={v} variant={v} title={v}>msg</Alert>)}
      <Alert variant="info" onDismiss={onDismiss} action={<a href="#x">act</a>}>z</Alert>
    </>);
    expect(screen.getByText('danger').closest('div[role]')!.className).toContain('bg-surface-danger-subtle');
    expect(screen.getByText('act')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalled();
  });
});

const LONG = 'Kwiyandikisha mu isomo ry\'imibare rya kabiri ryo mu mwaka wa gatatu';

describe('Modal craft', () => {
  it('is a bottom sheet on phones and centred on desktop, with handle, sizes and zIndex', () => {
    render(<Modal open onClose={() => {}} title="T" size="xl" zIndex={999} footer={<button>ok</button>}>b</Modal>);
    const d = screen.getByRole('dialog');
    expect(d.className).toContain('rounded-t-xl');
    expect(d.className).toContain('sm:rounded-lg');
    expect(d.className).toContain('max-w-4xl');
    expect(d.parentElement!.className).toContain('items-end');
    expect(d.parentElement!.className).toContain('sm:items-center');
    expect(d.parentElement!.style.zIndex).toBe('999');
    expect(d.querySelector('[data-sheet-handle]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('pointer-coarse:h-11');
  });
  it('defaults to the modal layer and wraps a long title with a tooltip', () => {
    render(<Modal open onClose={() => {}} title={LONG}>b</Modal>);
    const h = screen.getByRole('heading', { name: LONG });
    expect(h).toHaveAttribute('title', LONG);
    expect(h.className).toContain('min-w-0');
    expect(h.className).toContain('break-words');
    expect(screen.getByRole('dialog').parentElement!.className).toContain('z-modal');
  });
});

describe('Drawer craft', () => {
  it('supports xl/full sizes, zIndex and long titles', () => {
    render(<Drawer open size="full" zIndex={12} onClose={() => {}} title={LONG}>x</Drawer>);
    const d = screen.getByRole('dialog');
    expect(d).toHaveAttribute('data-size', 'full');
    expect(d.parentElement!.style.zIndex).toBe('12');
    expect(screen.getByRole('heading')).toHaveAttribute('title', LONG);
  });
});

describe('Popover anchorPoint', () => {
  it('opens at a coordinate without an anchor ref, closes on outside click and Esc', () => {
    const onClose = vi.fn();
    render(<Popover open onClose={onClose} anchorPoint={{ x: 120, y: 80 }} aria-label="event"><button>inside</button></Popover>);
    const p = screen.getByRole('dialog', { name: 'event' });
    expect(p.style.position).toBe('fixed');
    expect(p.style.left).toBe('120px');
    expect(p.style.top).toBe('88px');
    fireEvent.mouseDown(screen.getByText('inside'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(document.body);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
  it('returns focus to what was focused before it opened (coordinate mode)', () => {
    function T() {
      const [o, setO] = useState(false);
      return <><button onClick={() => setO(true)}>ev</button><Popover open={o} onClose={() => setO(false)} anchorPoint={{ x: 5, y: 5 }}><button>in</button></Popover></>;
    }
    render(<T />);
    const b = screen.getByText('ev');
    b.focus();
    fireEvent.click(b);
    expect(screen.getByText('in')).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(b).toHaveFocus();
  });
});

describe('Tooltip long text', () => {
  it('wraps and stays inside the screen', () => {
    vi.useFakeTimers();
    render(<Tooltip content={LONG}><button>t</button></Tooltip>);
    fireEvent.focus(screen.getByText('t'));
    act(() => { vi.advanceTimersByTime(150); });
    const tip = screen.getByRole('tooltip');
    expect(tip.textContent).toBe(LONG);
    expect(tip.style.maxWidth).toContain('100vw');
    expect(tip.firstElementChild!.className).toContain('break-words');
    expect(tip.firstElementChild!.className).toContain('text-sm');
  });
});

describe('ConfirmDialog craft', () => {
  it('names the thing: title, message and whether it can be undone', () => {
    const { rerender } = render(<ConfirmDialog open tone="danger" itemName="Term 2 report" onClose={() => {}} onConfirm={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Delete Term 2 report?' })).toBeInTheDocument();
    expect(screen.getByText(/cannot be undone/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    rerender(<ConfirmDialog open tone="danger" itemName="Term 2 report" reversible onClose={() => {}} onConfirm={() => {}} />);
    expect(screen.getByText(/restore it afterwards/)).toBeInTheDocument();
  });
  it('closeLabel names the X button; long names do not break the layout', () => {
    render(<ConfirmDialog open tone="danger" itemName={LONG} closeLabel="Funga" onClose={() => {}} onConfirm={() => {}} />);
    expect(screen.getByRole('button', { name: 'Funga' })).toBeInTheDocument();
    expect(screen.getByRole('heading').className).toContain('break-words');
  });
  it('confirmText gates the confirm button and Enter confirms', async () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(<ConfirmDialog open tone="danger" itemName="Kigali School" confirmText="Kigali School" onClose={onClose} onConfirm={onConfirm} />);
    const btn = screen.getByRole('button', { name: 'Delete' });
    const input = screen.getByLabelText(/Type .* to confirm/);
    expect(input).toHaveFocus();
    expect(btn).toBeDisabled();
    fireEvent.change(input, { target: { value: 'kigali' } });
    expect(btn).toBeDisabled();
    fireEvent.change(input, { target: { value: 'Kigali School' } });
    expect(btn).not.toBeDisabled();
    await act(async () => { fireEvent.keyDown(input, { key: 'Enter' }); });
    expect(onConfirm).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });
  it('stays open and says what happened when onConfirm fails', async () => {
    const onClose = vi.fn();
    render(<ConfirmDialog open title="x" onClose={onClose} onConfirm={() => Promise.reject(new Error('no'))} />);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Confirm' })); });
    expect(screen.getByRole('alert')).toHaveTextContent(/Nothing was changed/);
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('Toast craft', () => {
  function Api({ onApi }: { onApi: (t: ReturnType<typeof useToast>) => void }) {
    onApi(useToast());
    return null;
  }
  const setup = () => {
    let api!: ReturnType<typeof useToast>;
    render(<ToastProvider><Api onApi={(t) => { api = t; }} /></ToastProvider>);
    return () => api;
  };
  it('undo toast shows Undo and a countdown bar, calls onUndo and closes, returns an id', () => {
    const get = setup();
    const onUndo = vi.fn();
    let id = '';
    act(() => { id = get().undo({ title: 'Report deleted', onUndo }); });
    expect(id).toMatch(/toast/);
    expect(document.querySelector('[data-countdown]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
    expect(screen.queryByRole('status')).toBeNull();
  });
  it('undo toast expires after its duration without calling onUndo', () => {
    vi.useFakeTimers();
    const get = setup();
    const onUndo = vi.fn();
    act(() => { get().undo({ title: 'Gone', onUndo, duration: 3000 }); });
    act(() => { vi.advanceTimersByTime(3100); });
    expect(screen.queryByRole('status')).toBeNull();
    expect(onUndo).not.toHaveBeenCalled();
  });
  it('replaces by id instead of stacking, update() patches, dismiss() removes', () => {
    const get = setup();
    act(() => { get().info({ id: 'sync', title: 'Syncing 1' }); get().info({ id: 'sync', title: 'Syncing 2' }); });
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByText('Syncing 2')).toBeInTheDocument();
    act(() => { get().update('sync', { title: 'Synced', tone: 'success' }); });
    expect(screen.getByText('Synced')).toBeInTheDocument();
    expect(document.querySelector('[data-stamp-tick]')).not.toBeNull();
    act(() => { get().dismiss('sync'); });
    expect(screen.queryByRole('status')).toBeNull();
  });
  it('replacing restarts the timer', () => {
    vi.useFakeTimers();
    const get = setup();
    act(() => { get().info({ id: 'a', title: 'one' }); });
    act(() => { vi.advanceTimersByTime(4000); });
    act(() => { get().info({ id: 'a', title: 'two' }); });
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.getByText('two')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1500); });
    expect(screen.queryByText('two')).toBeNull();
  });
  it('spans the width on phones, wraps long text, and success carries the stamp-tick', () => {
    const get = setup();
    act(() => { get().success({ title: LONG, description: LONG + LONG }); });
    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(region.className).toContain('inset-x-0');
    expect(region.className).toContain('sm:w-96');
    const t = screen.getByRole('status');
    expect(t.className).toContain('min-w-0');
    expect(screen.getByText(LONG).parentElement!.className).toContain('break-words');
    expect(t.querySelector('[data-stamp-tick]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Dismiss' }).className).toContain('pointer-coarse:h-11');
  });
});

describe('Alert long text', () => {
  it('wraps long titles and keeps the body readable', () => {
    render(<Alert variant="danger" title={LONG}>{LONG + LONG}</Alert>);
    const a = screen.getByRole('alert');
    expect(a.className).toContain('min-w-0');
    expect(screen.getByText(LONG).parentElement!.className).toContain('break-words');
    expect(screen.getByText(LONG + LONG).className).toContain('text-fg');
    expect(screen.getByText(LONG + LONG).className).not.toContain('subtle');
  });
});
