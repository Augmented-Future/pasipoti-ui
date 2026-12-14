import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Radio, RadioGroup } from './Radio';

afterEach(cleanup);

const group = (props = {}) => (
  <RadioGroup label="Plan" defaultValue="a" {...props}>
    <Radio value="a" label="Alpha" />
    <Radio value="b" label="Beta" />
    <Radio value="c" label="Gamma" disabled />
  </RadioGroup>
);

describe('RadioGroup', () => {
  it('is a named radiogroup with a shared name', () => {
    render(group());
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeInTheDocument();
    const [a, b] = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(a.name).toBe(b.name);
    expect(a).toBeChecked();
  });
  it('click selects and fires onChange', () => {
    const onChange = vi.fn();
    render(group({ onChange }));
    fireEvent.click(screen.getByRole('radio', { name: 'Beta' }));
    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked();
  });
  it('arrow keys move selection and skip disabled, wrapping', () => {
    const onChange = vi.fn();
    render(group({ onChange }));
    const a = screen.getByRole('radio', { name: 'Alpha' });
    a.focus();
    fireEvent.keyDown(a, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith('b');
    const b = screen.getByRole('radio', { name: 'Beta' });
    expect(b).toHaveFocus();
    fireEvent.keyDown(b, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith('a');
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Alpha' }), { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith('b');
  });
  it('shows required mark and error', () => {
    render(group({ required: true, error: 'Pick one' }));
    expect(screen.getByText('(required)').className).toContain('text-fg-danger');
    expect(screen.getByRole('alert')).toHaveTextContent('Pick one');
  });
  it('disables all when group disabled', () => {
    render(group({ disabled: true }));
    screen.getAllByRole('radio').forEach((r) => expect(r).toBeDisabled());
  });
});

describe('Radio craft pass', () => {
  const long = 'Nzishyura ukoresheje telefoni igendanwa mu ntangiriro y’igihembwe';
  it('a 60-character label wraps and the control is 24px on touch', () => {
    render(
      <RadioGroup label={long} error={long} aria-label="x">
        <Radio value="a" label={long} description={long} />
      </RadioGroup>,
    );
    expect(screen.getAllByText(long, { selector: 'span.font-medium' })[0].className).toContain('break-words');
    expect(screen.getByRole('radio').className).toContain('pointer-coarse:h-6');
    expect(screen.getByRole('radiogroup').querySelector('label')!.className).toContain('min-w-0');
  });
  it('the dot grows from the ring over 150ms ease-out', () => {
    render(
      <RadioGroup aria-label="x">
        <Radio value="a" label="A" />
      </RadioGroup>,
    );
    const c = screen.getByRole('radio').className;
    expect(c).toContain('transition-[border-width,border-color,background-color]');
    expect(c).toContain('duration-150');
  });
});
