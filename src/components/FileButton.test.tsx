import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { FileButton } from './FileButton';

afterEach(cleanup);

const input = () => screen.getByTestId('file-button-input') as HTMLInputElement;
const pdf = new File(['x'], 'plan.pdf', { type: 'application/pdf' });
const png = new File(['x'], 'photo.png', { type: 'image/png' });

describe('FileButton', () => {
  it('is a button with an accessible name that opens the chooser', () => {
    render(<FileButton onFiles={() => {}}>Import contacts</FileButton>);
    const btn = screen.getByRole('button', { name: 'Import contacts' });
    const click = vi.spyOn(input(), 'click');
    fireEvent.click(btn);
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('the hidden input is out of the tab order and the accessibility tree', () => {
    render(<FileButton onFiles={() => {}} accept="image/*,.pdf" multiple>Add</FileButton>);
    expect(input()).toHaveAttribute('accept', 'image/*,.pdf');
    expect(input()).toHaveAttribute('multiple');
    expect(input()).toHaveAttribute('aria-hidden', 'true');
    expect(input()).toHaveAttribute('tabindex', '-1');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('passes the chosen files to onFiles', () => {
    const onFiles = vi.fn();
    render(<FileButton onFiles={onFiles} multiple>Add</FileButton>);
    fireEvent.change(input(), { target: { files: [pdf, png] } });
    expect(onFiles).toHaveBeenCalledWith([pdf, png]);
  });

  it('single mode passes only one file', () => {
    const onFiles = vi.fn();
    render(<FileButton onFiles={onFiles}>Add</FileButton>);
    fireEvent.change(input(), { target: { files: [pdf, png] } });
    expect(onFiles).toHaveBeenCalledWith([pdf]);
  });

  it('filters by accept and reports the rejected files', () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    render(<FileButton onFiles={onFiles} onReject={onReject} accept=".pdf" multiple>Add</FileButton>);
    fireEvent.change(input(), { target: { files: [pdf, png] } });
    expect(onFiles).toHaveBeenCalledWith([pdf]);
    expect(onReject).toHaveBeenCalledWith([png]);
  });

  it('loading keeps the label, shows the spinner and does not open the chooser', () => {
    render(<FileButton onFiles={() => {}} loading>Uploading</FileButton>);
    const click = vi.spyOn(input(), 'click');
    expect(screen.getByText('Uploading')).toBeInTheDocument();
    expect(screen.getByTestId('button-spinner')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button'));
    expect(click).not.toHaveBeenCalled();
  });

  it('disabled does not open the chooser', () => {
    render(<FileButton onFiles={() => {}} disabled>Add</FileButton>);
    const click = vi.spyOn(input(), 'click');
    fireEvent.click(screen.getByRole('button'));
    expect(click).not.toHaveBeenCalled();
  });

  it('supports every variant and the icon size (44px on touch) with a name', () => {
    render(
      <>
        <FileButton onFiles={() => {}} variant="secondary" size="sm">Sec</FileButton>
        <FileButton onFiles={() => {}} variant="ghost-danger">Ghost</FileButton>
        <FileButton onFiles={() => {}} variant="ghost" size="icon" aria-label="Attach file" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Sec' }).className).toContain('border-stroke-brand');
    expect(screen.getByRole('button', { name: 'Ghost' }).className).toContain('text-fg-danger');
    const icon = screen.getByRole('button', { name: 'Attach file' });
    expect(icon.className).toContain('pointer-coarse:h-11');
  });

  it('wraps a long label', () => {
    const long = 'Shyiramo urutonde rw abanyeshuri rwose rwanditse muri Excel cyangwa CSV kuva muri sisitemu y ishuri';
    render(<FileButton onFiles={() => {}}>{long}</FileButton>);
    const b = screen.getByRole('button', { name: long });
    expect(b.className).toContain('max-w-full');
    expect(b.className).toContain('min-h-10');
  });

  it('forwards the ref to the button', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<FileButton ref={ref} onFiles={() => {}}>Add</FileButton>);
    expect(ref.current).toBe(screen.getByRole('button'));
  });
});
