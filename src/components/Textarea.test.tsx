import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Textarea } from './Textarea';

afterEach(cleanup);

describe('Textarea', () => {
  it('labels, rows and solid focus ring', () => {
    render(<Textarea label="Bio" rows={6} />);
    const ta = screen.getByLabelText('Bio');
    expect(ta).toHaveAttribute('rows', '6');
    expect(ta.className).toContain('focus:border-stroke-focused');
    expect(ta.className).toContain('focus:ring-focus-halo');
  });
  it('error state', () => {
    render(<Textarea label="Bio" error="Too short" />);
    const ta = screen.getByLabelText('Bio');
    expect(ta).toHaveAttribute('aria-invalid', 'true');
    expect(ta.getAttribute('aria-describedby')).toBeTruthy();
    expect(screen.getByRole('alert')).toHaveTextContent('Too short');
  });
  it('hint shown without error', () => {
    render(<Textarea label="Bio" hint="Be brief" />);
    expect(screen.getByText('Be brief')).toBeInTheDocument();
  });
  it('character counter updates', () => {
    render(<Textarea label="Bio" maxLength={20} showCount />);
    expect(screen.getByText('0 / 20')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Bio'), { target: { value: 'hello' } });
    expect(screen.getByText('5 / 20')).toBeInTheDocument();
  });
  it('disabled', () => {
    render(<Textarea label="Bio" disabled />);
    expect(screen.getByLabelText('Bio')).toBeDisabled();
  });
});

describe('Textarea craft pass', () => {
  const long = 'Andika ibisobanuro birambuye ku mwana wawe n’ibyo akeneye mu ishuri';
  it('is 16px on touch and wrapperClassName replaces w-full', () => {
    const { container } = render(<Textarea aria-label="t" wrapperClassName="max-w-sm" />);
    expect(screen.getByLabelText('t').className).toContain('pointer-coarse:text-base');
    const wrap = container.firstElementChild as HTMLElement;
    expect(wrap.className).toContain('max-w-sm');
    expect(wrap.className).not.toContain('w-full');
  });
  it('counter uses tabular numbers and warns near the limit, then at it', () => {
    const { rerender } = render(<Textarea aria-label="t" maxLength={10} showCount value="12345" onChange={() => {}} />);
    expect(screen.getByText('5 / 10').className).toContain('tabular-nums');
    expect(screen.getByText('5 / 10').className).toContain('text-fg-subtle');
    rerender(<Textarea aria-label="t" maxLength={10} showCount value="123456789" onChange={() => {}} />);
    expect(screen.getByText('9 / 10').className).toContain('text-fg-warning');
    rerender(<Textarea aria-label="t" maxLength={10} showCount value="1234567890" onChange={() => {}} />);
    expect(screen.getByText('10 / 10').className).toContain('text-fg-danger');
  });
  it('a 60-character label and error wrap', () => {
    render(<Textarea label={long} error={long} />);
    expect(screen.getByText(long, { selector: 'label' }).className).toContain('break-words');
    expect(screen.getByRole('alert').querySelector('span')!.className).toContain('break-words');
  });
});
