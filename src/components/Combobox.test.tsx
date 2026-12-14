import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Combobox } from './Combobox';

afterEach(cleanup);

const options = [
  { value: 'rw', label: 'Rwanda', description: 'East Africa' },
  { value: 'ke', label: 'Kenya' },
  { value: 'ug', label: 'Uganda', disabled: true },
  { value: 'tz', label: 'Tanzania' },
];

function Harness(props: Partial<React.ComponentProps<typeof Combobox>>) {
  const [v, setV] = useState<string | null>(null);
  return <Combobox label="Country" options={options} value={v} onChange={(x) => setV(x)} {...props} />;
}

describe('Combobox', () => {
  it('has combobox semantics and opens with ArrowDown', () => {
    render(<Harness />);
    const input = screen.getByRole('combobox', { name: 'Country' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('navigates with arrows (skipping disabled), Home/End, selects with Enter', () => {
    render(<Harness />);
    const input = screen.getByRole('combobox');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const opts = screen.getAllByRole('option');
    expect(input.getAttribute('aria-activedescendant')).toBe(opts[0].id);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' }); // skips Uganda
    expect(input.getAttribute('aria-activedescendant')).toBe(opts[3].id);
    fireEvent.keyDown(input, { key: 'Home' });
    expect(input.getAttribute('aria-activedescendant')).toBe(opts[0].id);
    fireEvent.keyDown(input, { key: 'End' });
    expect(input.getAttribute('aria-activedescendant')).toBe(opts[3].id);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(input).toHaveValue('Tanzania');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('filters locally and closes with Escape', () => {
    render(<Harness />);
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'ke' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('shows the empty state', () => {
    render(<Harness />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'zzz' } });
    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('async mode: does not filter locally, calls onInputChange, shows loading', () => {
    const onInputChange = vi.fn();
    render(<Harness onInputChange={onInputChange} loading />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'zzz' } });
    expect(onInputChange).toHaveBeenCalledWith('zzz');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('offers creation of free text', () => {
    const onCreate = vi.fn();
    render(<Harness allowCreate onCreate={onCreate} />);
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'Mali' } });
    fireEvent.click(screen.getByRole('option', { name: 'Add "Mali"' }));
    expect(onCreate).toHaveBeenCalledWith('Mali');
  });

  it('click selects; shows error and required mark', () => {
    render(<Harness required error="Pick one" />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('(required)')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Pick one');
    fireEvent.click(input);
    fireEvent.click(screen.getByRole('option', { name: /Kenya/ }));
    expect(input).toHaveValue('Kenya');
  });
});

describe('Combobox craft pass', () => {
  it('a 60-character option is truncated with its full text as tooltip; rows are 44px on touch; field text 16px on touch', () => {
    const long = 'Ubutumwa bwo kwemeza ko wishyuye amafaranga y’ishuri y’igihembwe cya mbere';
    render(<Combobox label="Pick" options={[{ value: 'l', label: long }]} />);
    const input = screen.getByRole('combobox');
    expect(input.className).toContain('pointer-coarse:text-base');
    fireEvent.click(input);
    const text = screen.getByText(long);
    expect(text.className).toContain('truncate');
    expect(text).toHaveAttribute('title', long);
    expect(screen.getByRole('option').className).toContain('pointer-coarse:min-h-11');
  });
  it('shows a spinner in the field while loading', () => {
    const { container } = render(<Combobox label="Pick" options={[]} loading />);
    expect(container.querySelector('svg.animate-spin')).not.toBeNull();
  });
});

function MultiHarness({ onValuesChange, ...props }: Partial<React.ComponentProps<typeof Combobox>>) {
  const [vs, setVs] = useState<string[]>([]);
  return (
    <Combobox
      label="Guests"
      multiple
      options={options}
      values={vs}
      onValuesChange={(x, o) => {
        setVs(x);
        onValuesChange?.(x, o);
      }}
      {...props}
    />
  );
}

describe('Combobox multiple', () => {
  it('picking keeps the list open, adds a removable chip and drops the option from the list', () => {
    render(<MultiHarness />);
    const input = screen.getByRole('combobox', { name: 'Guests' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('option', { name: /Rwanda/ }));
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('option', { name: /Rwanda/ })).toBeNull();
    fireEvent.click(screen.getByRole('option', { name: /Kenya/ }));
    const list = screen.getByRole('list', { name: 'Selected' });
    expect(list).toHaveTextContent('Rwanda');
    expect(list).toHaveTextContent('Kenya');
    expect(screen.getByRole('status')).toHaveTextContent('Added Kenya');
    fireEvent.click(screen.getByRole('button', { name: 'Remove Rwanda' }));
    expect(screen.queryByRole('list', { name: 'Selected' })).toHaveTextContent('Kenya');
    expect(screen.getByRole('status')).toHaveTextContent('Removed Rwanda');
    expect(screen.getByRole('option', { name: /Rwanda/ })).toBeInTheDocument();
  });

  it('keyboard: Enter adds the active option, Backspace on empty input removes the last chip', () => {
    const onValuesChange = vi.fn();
    render(<MultiHarness onValuesChange={onValuesChange} />);
    const input = screen.getByRole('combobox');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onValuesChange).toHaveBeenLastCalledWith(['rw'], [expect.objectContaining({ value: 'rw' })]);
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(onValuesChange).toHaveBeenLastCalledWith([], []);
  });

  it('free text: Enter and the Add row create an item whose value is the typed text', () => {
    const onCreate = vi.fn();
    render(<MultiHarness allowCreate onCreate={onCreate} />);
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'Mary K' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onCreate).toHaveBeenCalledWith('Mary K');
    expect(screen.getByRole('list', { name: 'Selected' })).toHaveTextContent('Mary K');
    expect(input).toHaveValue('');
    fireEvent.change(input, { target: { value: 'Jean' } });
    fireEvent.click(screen.getByRole('option', { name: /Add "Jean"/ }));
    expect(screen.getByRole('list', { name: 'Selected' })).toHaveTextContent('Jean');
    // The same text is not added twice.
    fireEvent.change(input, { target: { value: 'mary k' } });
    expect(screen.queryByRole('option', { name: /Add/ })).toBeNull();
  });

  it('async search: typing reports the text, picking clears it and keeps chips for options that left the results', () => {
    const onInputChange = vi.fn();
    function Async() {
      const [vs, setVs] = useState<string[]>([]);
      const [opts, setOpts] = useState(options);
      return (
        <Combobox
          label="People"
          multiple
          options={opts}
          values={vs}
          onValuesChange={setVs}
          onInputChange={(t) => {
            onInputChange(t);
            setOpts(t === 'ke' ? [{ value: 'ke', label: 'Kenya' }] : options);
          }}
        />
      );
    }
    render(<Async />);
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'ke' } });
    expect(onInputChange).toHaveBeenLastCalledWith('ke');
    fireEvent.click(screen.getByRole('option', { name: /Kenya/ }));
    expect(onInputChange).toHaveBeenLastCalledWith('');
    // results swapped back to the full list; Kenya is still shown as a chip with its label.
    expect(screen.getByRole('list', { name: 'Selected' })).toHaveTextContent('Kenya');
    expect(input).toHaveValue('');
  });

  it('works uncontrolled and keeps the single-select mode untouched', () => {
    render(<Combobox label="Guests" multiple options={options} />);
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('option', { name: /Kenya/ }));
    expect(screen.getByRole('list', { name: 'Selected' })).toHaveTextContent('Kenya');
  });

  it('long labels truncate in the chip with the full text in the tooltip; remove button is named', () => {
    const long = 'Umuryango w abanyeshuri n abarezi b ishuri ryisumbuye rya Kigali ryo mu Karere ka Nyarugenge';
    render(<MultiHarness options={[{ value: 'x', label: long }]} values={['x']} />);
    expect(screen.getByTitle(long).className).toContain('truncate');
    expect(screen.getByRole('button', { name: `Remove ${long}` })).toBeInTheDocument();
  });

  it('disabled hides the remove buttons', () => {
    render(<MultiHarness values={['rw']} disabled />);
    expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull();
  });
});
