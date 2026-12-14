import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { FileUpload, matchesAccept } from './FileUpload';

afterEach(cleanup);

const file = (name: string, size = 10, type = 'application/pdf') => {
  const f = new File(['x'.repeat(size)], name, { type });
  return f;
};

describe('FileUpload', () => {
  it('matchesAccept handles extensions, mime and wildcards', () => {
    expect(matchesAccept({ name: 'a.PDF', type: '' }, '.pdf')).toBe(true);
    expect(matchesAccept({ name: 'a.png', type: 'image/png' }, 'image/*')).toBe(true);
    expect(matchesAccept({ name: 'a.txt', type: 'text/plain' }, '.pdf,image/*')).toBe(false);
  });

  it('browse button opens the hidden input; selected files are reported', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload label="Attach" onFilesSelected={onFilesSelected} />);
    const input = screen.getByTestId('file-upload-input') as HTMLInputElement;
    const click = vi.spyOn(input, 'click');
    fireEvent.click(screen.getByRole('button', { name: 'Browse files' }));
    expect(click).toHaveBeenCalled();
    fireEvent.change(input, { target: { files: [file('a.pdf')] } });
    expect(onFilesSelected).toHaveBeenCalledWith([expect.objectContaining({ name: 'a.pdf' })]);
  });

  it('accepts dropped files and rejects bad type / size with messages', () => {
    const onFilesSelected = vi.fn();
    const onReject = vi.fn();
    render(
      <FileUpload label="Attach" accept=".pdf" maxSize={100} multiple onFilesSelected={onFilesSelected} onReject={onReject} />,
    );
    const zone = screen.getByRole('group', { name: 'Attach' });
    fireEvent.drop(zone, {
      dataTransfer: { files: [file('ok.pdf'), file('big.pdf', 500), file('pic.png', 1, 'image/png')] },
    });
    expect(onFilesSelected).toHaveBeenCalledWith([expect.objectContaining({ name: 'ok.pdf' })]);
    expect(onReject).toHaveBeenCalled();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('big.pdf is larger than 100 B.');
    expect(alert).toHaveTextContent('pic.png is not an accepted file type');
  });

  it('enforces single file when not multiple, and maxFiles', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload label="A" onFilesSelected={onFilesSelected} />);
    fireEvent.drop(screen.getByRole('group'), { dataTransfer: { files: [file('1.pdf'), file('2.pdf')] } });
    expect(onFilesSelected.mock.calls[0][0]).toHaveLength(1);
    expect(screen.getByRole('alert')).toHaveTextContent('2.pdf was not added');
  });

  it('lists files with progress, error and remove', () => {
    const onRemove = vi.fn();
    render(
      <FileUpload
        label="A"
        hint="PDF up to 10 MB"
        onFilesSelected={() => {}}
        onRemove={onRemove}
        files={[
          { id: '1', name: 'a.pdf', size: 2048, status: 'uploading', progress: 0.4 },
          { id: '2', name: 'b.pdf', size: 10, status: 'error', error: 'Upload failed' },
        ]}
      />,
    );
    expect(screen.getByRole('progressbar', { name: 'Uploading a.pdf' })).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByText('Upload failed')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove b.pdf' }));
    expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ id: '2' }));
    expect(screen.getByRole('group')).toHaveAttribute('aria-describedby', expect.stringContaining('-hint'));
  });

  it('is inert when disabled', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload label="A" disabled onFilesSelected={onFilesSelected} />);
    expect(screen.getByRole('button', { name: 'Browse files' })).toBeDisabled();
    fireEvent.drop(screen.getByRole('group'), { dataTransfer: { files: [file('1.pdf')] } });
    expect(onFilesSelected).not.toHaveBeenCalled();
  });
});

describe('FileUpload craft pass', () => {
  const longName = 'Ifishi-yo-kwishyura-amafaranga-y-ishuri-y-igihembwe-cya-mbere-2026.pdf';
  it('a long file name truncates with a tooltip; the remove button has a 44px tap area on touch', () => {
    render(
      <FileUpload label="A" onFilesSelected={() => {}} onRemove={() => {}} files={[{ id: '1', name: longName, size: 2048, status: 'done' }]} />,
    );
    const name = screen.getByText(longName);
    expect(name.className).toContain('truncate');
    expect(name.className).toContain('min-w-0');
    expect(name).toHaveAttribute('title', longName);
    expect(screen.getByRole('button', { name: `Remove ${longName}` }).className).toContain('pointer-coarse:after:-inset-1.5');
  });
  it('says what is happening in words while uploading, in tabular numbers', () => {
    render(<FileUpload label="A" onFilesSelected={() => {}} files={[{ id: '1', name: 'a.pdf', size: 1, status: 'uploading', progress: 0.4 }]} />);
    const t = screen.getByText('Uploading… 40%');
    expect(t.className).toContain('tabular-nums');
  });
  it('the drag-and-drop line goes away on touch, the button stays', () => {
    render(<FileUpload label="A" onFilesSelected={() => {}} />);
    expect(screen.getByText('Drag files here or').className).toContain('pointer-coarse:hidden');
    expect(screen.getByRole('button', { name: 'Browse files' })).toBeInTheDocument();
  });
});
