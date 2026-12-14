import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { FormField, fieldWrapperClasses } from './FormField';
import { Input } from './Input';
import { Select } from './Select';
import { Textarea } from './Textarea';

afterEach(cleanup);

describe('FormField', () => {
  it('shows (required) in red and wires aria', () => {
    render(<FormField label="Name" required hint="Full name">{(p) => <input {...p} />}</FormField>);
    const mark = screen.getByText('(required)');
    expect(mark.className).toContain('text-fg-danger');
    const input = screen.getByLabelText(/Name/);
    expect(input).toBeRequired();
    expect(input.getAttribute('aria-describedby')).toBeTruthy();
    expect(document.body.textContent).not.toContain('*');
  });
  it('shows (optional) muted, never both', () => {
    render(<FormField label="Nick" optional required>{(p) => <input {...p} />}</FormField>);
    expect(screen.queryByText('(optional)')).toBeNull();
    cleanup();
    render(<FormField label="Nick" optional>{(p) => <input {...p} />}</FormField>);
    expect(screen.getByText('(optional)').className).toContain('text-fg-subtle');
  });
  it('error renders alert and aria-invalid', () => {
    render(<FormField label="Nick" error="Bad">{(p) => <input {...p} />}</FormField>);
    expect(screen.getByRole('alert')).toHaveTextContent('Bad');
    expect(screen.getByLabelText('Nick')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('required/optional on fields', () => {
  it('Input', () => {
    render(<Input label="A" required />);
    expect(screen.getByText('(required)')).toBeInTheDocument();
    cleanup();
    render(<Input label="A" optional />);
    expect(screen.getByText('(optional)')).toBeInTheDocument();
  });
  it('Textarea', () => {
    render(<Textarea label="B" optional />);
    expect(screen.getByText('(optional)')).toBeInTheDocument();
  });
  it('Select', () => {
    render(<Select label="C" required options={[{ value: 'a', label: 'A' }]} />);
    expect(screen.getByText('(required)')).toBeInTheDocument();
    expect(screen.getByLabelText(/C/)).toBeRequired();
  });
});

describe('Select', () => {
  it('uses size + focus classes and error state', () => {
    render(<Select label="S" selectSize="sm" error="Pick one" options={[]} />);
    const sel = screen.getByLabelText('S');
    expect(sel.className).toContain('h-8');
    expect(sel.className).toContain('focus:ring-stroke-danger');
    expect(sel).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Pick one');
  });
  it('keeps onChange(value) signature', async () => {
    const { fireEvent } = await import('@testing-library/react');
    let got = '';
    render(<Select aria-label="x" onChange={(v) => (got = v)} options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />);
    fireEvent.change(screen.getByLabelText('x'), { target: { value: 'b' } });
    expect(got).toBe('b');
  });
});

describe('FormField craft pass', () => {
  const long = 'Andika izina ry’umubyeyi cyangwa umurezi nk’uko riri ku ndangamuntu';
  it('a 60-character label, hint and error wrap and the icon stays on the first line', () => {
    render(
      <FormField label={long} error={long}>
        {(p) => <input {...p} />}
      </FormField>,
    );
    expect(screen.getByText(long, { selector: 'label' }).className).toContain('break-words');
    const alert = screen.getByRole('alert');
    expect(alert.className).toContain('items-start');
    expect(alert.querySelector('svg')!.getAttribute('class')).toContain('mt-[3px]');
  });
  it('fieldWrapperClasses keeps w-full unless a width is given', () => {
    expect(fieldWrapperClasses('')).toContain('w-full');
    expect(fieldWrapperClasses('md:w-1/2')).not.toContain('w-full');
    expect(fieldWrapperClasses('mt-2')).toContain('w-full');
  });
});
