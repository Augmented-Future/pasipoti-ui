import React, { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ChipInput } from './ChipInput';

afterEach(cleanup);

const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v) || 'Not a valid email';

function Harness(props: Partial<React.ComponentProps<typeof ChipInput>> & { initial?: string[] }) {
  const [v, setV] = useState<string[]>(props.initial ?? []);
  return (
    <>
      <ChipInput label="To" value={v} onChange={setV} {...props} />
      <output data-testid="out">{JSON.stringify(v)}</output>
    </>
  );
}
const out = () => JSON.parse(screen.getByTestId('out').textContent!);

describe('ChipInput', () => {
  it('commits with Enter, comma, semicolon and blur', () => {
    render(<Harness />);
    const input = screen.getByRole('textbox', { name: 'To' });
    fireEvent.change(input, { target: { value: 'a' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.change(input, { target: { value: 'b' } });
    fireEvent.keyDown(input, { key: ',' });
    fireEvent.change(input, { target: { value: 'c' } });
    fireEvent.keyDown(input, { key: ';' });
    fireEvent.change(input, { target: { value: 'd' } });
    fireEvent.blur(input);
    expect(out()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('Tab commits without preventing default', () => {
    render(<Harness />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'x' } });
    const notPrevented = fireEvent.keyDown(input, { key: 'Tab' });
    expect(notPrevented).toBe(true);
    expect(out()).toEqual(['x']);
  });

  it('splits pasted text on commas, semicolons and newlines, dedupes', () => {
    render(<Harness initial={['a']} />);
    const input = screen.getByRole('textbox');
    fireEvent.paste(input, { clipboardData: { getData: () => 'a, b;c\nd' } });
    expect(out()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('Backspace on empty removes last chip', () => {
    render(<Harness initial={['a', 'b']} />);
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Backspace' });
    expect(out()).toEqual(['a']);
  });

  it('remove button removes a chip', () => {
    render(<Harness initial={['a', 'b']} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove a' }));
    expect(out()).toEqual(['b']);
  });

  it('marks invalid chips in danger tone', () => {
    render(<Harness initial={['ok@x.com', 'nope']} validate={emailOk} />);
    expect(screen.getByText('nope').closest('[data-tone]')).toHaveAttribute('data-tone', 'danger');
    expect(screen.getByText('ok@x.com').closest('[data-tone]')).toHaveAttribute('data-tone', 'brand');
  });

  it('respects max', () => {
    render(<Harness max={2} />);
    const input = screen.getByRole('textbox');
    fireEvent.paste(input, { clipboardData: { getData: () => 'a,b,c' } });
    expect(out()).toEqual(['a', 'b']);
  });

  it('suggestions popup: arrow + Enter picks, Enter without highlight commits typed', () => {
    render(<Harness suggestions={[{ value: 'ada@x.com', label: 'Ada' }, { value: 'bob@x.com', label: 'Bob' }]} />);
    const input = screen.getByRole('combobox', { name: 'To' });
    fireEvent.change(input, { target: { value: 'a' } });
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(out()).toEqual(['ada@x.com']);
    fireEvent.change(input, { target: { value: 'zed@y.com' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(out()).toEqual(['ada@x.com', 'zed@y.com']);
  });

  it('shows error', () => {
    render(<Harness error="Required" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });
});

describe('ChipInput craft pass', () => {
  it('commitOnSpace commits on Space; off by default', () => {
    const { unmount } = render(<Harness />);
    let input = screen.getByRole('textbox', { name: 'To' });
    fireEvent.change(input, { target: { value: 'one' } });
    fireEvent.keyDown(input, { key: ' ' });
    expect(out()).toEqual([]);
    unmount();
    render(<Harness commitOnSpace />);
    input = screen.getByRole('textbox', { name: 'To' });
    fireEvent.change(input, { target: { value: 'one' } });
    fireEvent.keyDown(input, { key: ' ' });
    expect(out()).toEqual(['one']);
  });

  it('double-click edits a chip in place; Enter saves', () => {
    render(<Harness initial={['ada@x.rw', 'bob@x.rw']} />);
    fireEvent.doubleClick(screen.getByText('ada@x.rw'));
    const box = screen.getByRole('textbox', { name: 'Edit ada@x.rw' });
    fireEvent.change(box, { target: { value: 'ada@pasipoti.world' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(out()).toEqual(['ada@pasipoti.world', 'bob@x.rw']);
    expect(screen.queryByRole('textbox', { name: /^Edit/ })).toBeNull();
  });

  it('Enter on a focused chip starts editing; Escape cancels; empty removes', () => {
    render(<Harness initial={['ada', 'bob']} />);
    const chip = screen.getByText('ada').closest('[data-tone]') as HTMLElement;
    expect(chip.tabIndex).toBe(0);
    fireEvent.keyDown(chip, { key: 'Enter' });
    let box = screen.getByRole('textbox', { name: 'Edit ada' });
    fireEvent.change(box, { target: { value: 'changed' } });
    fireEvent.keyDown(box, { key: 'Escape' });
    expect(out()).toEqual(['ada', 'bob']);
    fireEvent.keyDown(screen.getByText('bob').closest('[data-tone]') as HTMLElement, { key: 'Enter' });
    box = screen.getByRole('textbox', { name: 'Edit bob' });
    fireEvent.change(box, { target: { value: '  ' } });
    fireEvent.blur(box);
    expect(out()).toEqual(['ada']);
  });

  it('editable={false} keeps chips plain', () => {
    render(<Harness initial={['ada']} editable={false} />);
    const chip = screen.getByText('ada').closest('[data-tone]') as HTMLElement;
    expect(chip.getAttribute('tabindex')).toBeNull();
    fireEvent.doubleClick(screen.getByText('ada'));
    expect(screen.queryByRole('textbox', { name: 'Edit ada' })).toBeNull();
  });

  it('invalid chips carry an icon as well as the red tone; 60-character chips truncate; wrapperClassName sizes', () => {
    const long = 'Ubutumwa bwo kwemeza ko wishyuye amafaranga y’ishuri y’igihembwe cya mbere';
    const { container } = render(<Harness initial={[long]} validate={() => 'Not valid'} wrapperClassName="max-w-md" />);
    const chip = screen.getByText(long).closest('[data-tone]') as HTMLElement;
    expect(chip.querySelector('svg')).not.toBeNull();
    expect(screen.getByText(long).className).toContain('truncate');
    expect((container.firstElementChild as HTMLElement).className).toContain('max-w-md');
  });
});
