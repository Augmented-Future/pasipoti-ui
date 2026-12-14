import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SearchInput } from './SearchInput';
import { Button } from './Button';
import { Input } from './Input';

afterEach(cleanup);

describe('SearchInput', () => {
  it('is a pill search landmark named after the placeholder', () => {
    render(<SearchInput placeholder="Search contacts" />);
    const input = screen.getByRole('searchbox', { name: 'Search contacts' });
    expect(input).toBeInTheDocument();
    const wrapper = screen.getByRole('search');
    expect(wrapper.className).toContain('rounded-pill');
    expect(wrapper.className).toContain('h-10');
  });

  it('has a compact size', () => {
    render(<SearchInput size="sm" />);
    expect(screen.getByRole('search').className).toContain('h-8');
  });

  it('hides the clear button until there is text', () => {
    render(<SearchInput />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'ann' } });
    expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument();
  });

  it('works uncontrolled: clear empties the field, refocuses it and reports both callbacks', () => {
    const onClear = vi.fn();
    const onValueChange = vi.fn();
    render(<SearchInput defaultValue="abc" onClear={onClear} onValueChange={onValueChange} />);
    const input = screen.getByRole('searchbox') as HTMLInputElement;
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input.value).toBe('');
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('');
    expect(document.activeElement).toBe(input);
  });

  it('works controlled and clears on Escape', () => {
    const Harness = () => {
      const [v, setV] = useState('hello');
      return <SearchInput value={v} onValueChange={setV} />;
    };
    render(<Harness />);
    const input = screen.getByRole('searchbox') as HTMLInputElement;
    expect(input.value).toBe('hello');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input.value).toBe('');
  });

  it('lets a consumer prevent the Escape clear', () => {
    render(<SearchInput defaultValue="keep" onKeyDown={(e) => e.preventDefault()} />);
    const input = screen.getByRole('searchbox') as HTMLInputElement;
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input.value).toBe('keep');
  });

  it('renders the end slot and hides clear when disabled', () => {
    render(<SearchInput defaultValue="x" disabled endSlot={<kbd>/</kbd>} />);
    expect(screen.getByText('/')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('forwards its ref to the input', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<SearchInput ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('searchbox'));
  });
});

describe('Button (design-system decision 1 and 2)', () => {
  it('uses one weight at every size and a visible solid keyboard focus ring', () => {
    render(
      <>
        <Button size="sm">a</Button>
        <Button size="md">b</Button>
        <Button size="lg">c</Button>
      </>,
    );
    const [sm, md, lg] = screen.getAllByRole('button');
    expect(sm.className).toContain('h-8');
    expect(md.className).toContain('h-10');
    expect(lg.className).toContain('h-12');
    expect(lg.className).toContain('text-base');
    for (const b of [sm, md, lg]) {
      expect(b.className).not.toContain('font-semibold');
      expect(b.className).not.toContain('text-lg');
      expect(b.className).toContain('focus-visible:ring-stroke-focused ');
      expect(b.className).not.toContain('/30');
    }
  });
});

describe('Input (design-system decision 3)', () => {
  it('is 40px by default, 32px compact', () => {
    render(
      <>
        <Input aria-label="one" />
        <Input aria-label="two" inputSize="sm" />
      </>,
    );
    expect(screen.getByLabelText('one').className).toContain('h-10');
    expect(screen.getByLabelText('two').className).toContain('h-8');
  });

  it('shows errors as border + icon + message, announced and linked to the field', () => {
    render(<Input label="Email" error="Enter a valid email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Enter a valid email');
    expect(alert.querySelector('svg')).not.toBeNull();
    expect(input).toHaveAttribute('aria-describedby', alert.id);
    expect(input.className).toContain('border-stroke-danger');
    expect(input.className).toContain('focus:ring-stroke-danger');
  });

  it('uses a navy border with a yellow highlighter halo', () => {
    render(<Input aria-label="plain" />);
    const c = screen.getByLabelText('plain').className;
    expect(c).toContain('focus:border-stroke-focused');
    expect(c).toContain('focus:ring-focus-halo');
    expect(c).not.toMatch(/ring-action-(primary|danger)\/20/);
  });
});

const LONG = 'Ubutumwa bwo kwemeza ko wishyuye amafaranga y’ishuri y’igihembwe cya mbere';

describe('Button craft pass: link, icon, loading, long text', () => {
  it('link variant is an inline brand-coloured text action with no fixed height and an underline on hover', () => {
    render(<Button variant="link">Read the terms</Button>);
    const b = screen.getByRole('button', { name: 'Read the terms' });
    expect(b.className).toContain('text-fg-brand');
    expect(b.className).toContain('hover:decoration-current');
    expect(b.className).toMatch(/(^|\s)inline(\s|$)/);
    expect(b.className).not.toMatch(/(^|\s)(min-)?h-\d/);
    expect(b.className).not.toContain('inline-flex');
  });

  it('icon size is a square 40px (44px on touch) button that needs a name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Button size="icon" aria-label="Bold">B</Button>);
    const b = screen.getByRole('button', { name: 'Bold' });
    expect(b.className).toContain('h-10');
    expect(b.className).toContain('w-10');
    expect(b.className).toContain('pointer-coarse:h-11');
    expect(b.className).toContain('pointer-coarse:w-11');
    expect(warn).not.toHaveBeenCalled();
    render(<Button size="icon">?</Button>);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'));
    warn.mockRestore();
  });

  it('loading keeps the same label and colour, shows a spinner, is busy and swallows clicks', () => {
    const onClick = vi.fn();
    render(<Button isLoading onClick={onClick}>Pay now</Button>);
    const b = screen.getByRole('button', { name: 'Pay now' });
    expect(b).toHaveAttribute('aria-busy', 'true');
    expect(b).not.toBeDisabled();
    expect(b.className).toContain('bg-action-primary');
    expect(b.className).not.toContain('opacity');
    expect(screen.getByTestId('button-spinner')).toBeInTheDocument();
    fireEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading with an icon swaps the icon for the spinner instead of adding width', () => {
    render(<Button isLoading leftIcon={<i data-testid="ico" />}>Save</Button>);
    expect(screen.queryByTestId('ico')).toBeNull();
    expect(screen.getAllByTestId('button-spinner')).toHaveLength(1);
  });

  it('a 60-character label wraps: heights are minimums and text centres', () => {
    render(<Button>{LONG}</Button>);
    const b = screen.getByRole('button');
    expect(b.className).toContain('min-h-10');
    expect(b.className).toContain('max-w-full');
    expect(b.className).toContain('text-center');
    expect(b.className).not.toMatch(/(^|\s)h-10(\s|$)/);
  });
});

describe('Input craft pass', () => {
  it('leadingIcon sits inside the field, decorative, with room for the text', () => {
    render(<Input label="Search" leadingIcon={<svg data-testid="lead" />} />);
    const input = screen.getByLabelText('Search');
    expect(input.className).toContain('pl-9');
    expect(screen.getByTestId('lead').closest('span')!).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('lead').closest('span')!.className).toContain('text-icon-subtle');
  });

  it('wrapperClassName sizes the field: a width class replaces w-full', () => {
    const { container } = render(<Input aria-label="a" wrapperClassName="w-40" />);
    const wrap = container.firstElementChild as HTMLElement;
    expect(wrap.className).toContain('w-40');
    expect(wrap.className).not.toContain('w-full');
    cleanup();
    const again = render(<Input aria-label="b" />);
    expect((again.container.firstElementChild as HTMLElement).className).toContain('w-full');
  });

  it('a 60-character label and error wrap instead of overflowing', () => {
    const { container } = render(<Input label={LONG} error={LONG} />);
    expect((container.firstElementChild as HTMLElement).className).toContain('min-w-0');
    expect(screen.getByText(LONG, { selector: 'label' }).className).toContain('break-words');
    expect(screen.getByRole('alert').querySelector('span')!.className).toContain('break-words');
    expect(screen.getByLabelText(new RegExp(LONG.slice(0, 20))).className).toContain('min-w-0');
  });

  it('field text is 16px on touch', () => {
    render(<Input aria-label="t" />);
    expect(screen.getByLabelText('t').className).toContain('pointer-coarse:text-base');
  });
});

describe('SearchInput craft pass', () => {
  it('loading swaps the magnifier for a spinner and says so in words', () => {
    render(<SearchInput loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Searching…');
    expect(screen.getByRole('searchbox')).toHaveAttribute('aria-busy', 'true');
  });

  it('clear button has a 44px tap area on touch', () => {
    render(<SearchInput defaultValue="x" />);
    expect(screen.getByRole('button', { name: 'Clear search' }).className).toContain('pointer-coarse:after:');
  });
});
