import React, { useId, useRef, useState } from 'react';
import { AlertCircle, Check, Paperclip, Upload, X } from '../icons/icons';
import { Button } from './Button';
import { FieldLabel, FieldMessage } from './FormField';
import { focusRing } from './focusRing';

export type FileUploadStatus = 'pending' | 'uploading' | 'done' | 'error';

/** A file row in the list. The parent owns the list and its upload progress. */
export interface FileUploadItem {
  id: string;
  name: string;
  size: number;
  status?: FileUploadStatus;
  /** 0..1 while `status === 'uploading'`. */
  progress?: number;
  /** Reason shown when `status === 'error'`. */
  error?: string;
}

export interface FileRejection {
  file: File;
  reason: 'type' | 'size' | 'count';
  message: string;
}

export interface FileUploadMessages {
  wrongType: (name: string, accept: string) => string;
  tooLarge: (name: string, maxSize: number) => string;
  tooMany: (name: string, max: number) => string;
}

export interface FileUploadProps {
  /**
   * Rows to show (controlled: you own the list and its progress). Leave it out and the component keeps its own list of
   * the accepted files, with a remove button on each row (uncontrolled); `onFilesSelected` and `onRemove` still tell you.
   */
  files?: FileUploadItem[];
  /** Accepted files only; rejected ones go to `onReject` and show an error. */
  onFilesSelected: (files: File[]) => void;
  onReject?: (rejections: FileRejection[]) => void;
  onRemove?: (item: FileUploadItem) => void;
  /** Native `accept`: ".pdf,image/*". Also enforced on drop. */
  accept?: string;
  /** Open the camera directly on phones: `environment` (back camera) or `user` (front). */
  capture?: 'user' | 'environment' | boolean;
  multiple?: boolean;
  /** Bytes. */
  maxSize?: number;
  /** Max files in the list (counts `files` already present). */
  maxFiles?: number;
  disabled?: boolean;
  label?: string;
  /** Help text; wired with aria-describedby. */
  hint?: string;
  /** External error (e.g. server). Validation errors show here too. */
  error?: string;
  required?: boolean;
  optional?: boolean;
  requiredText?: string;
  optionalText?: string;
  dropText?: string;
  dragActiveText?: string;
  browseText?: string;
  removeLabel?: (name: string) => string;
  /** Words shown while a file uploads. Default "Uploading… 40%". */
  uploadingText?: (percent: number) => string;
  messages?: Partial<FileUploadMessages>;
  id?: string;
  className?: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${Math.round(bytes / (1024 * 102.4)) / 10} MB`;
  return `${Math.round(bytes / (1024 * 1024 * 102.4)) / 10} GB`;
}

export function matchesAccept(file: { name: string; type: string }, accept?: string): boolean {
  if (!accept) return true;
  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.length) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return tokens.some((t) => {
    if (t.startsWith('.')) return name.endsWith(t);
    if (t.endsWith('/*')) return type.startsWith(t.slice(0, -1));
    return type === t;
  });
}

const defaultMessages: FileUploadMessages = {
  wrongType: (name, accept) => `${name} is not an accepted file type (${accept}).`,
  tooLarge: (name, maxSize) => `${name} is larger than ${formatFileSize(maxSize)}.`,
  tooMany: (name, max) => `${name} was not added: you can attach up to ${max} file${max === 1 ? '' : 's'}.`,
};

/** Drag-and-drop zone + browse button + list of selected files with progress. */
export function FileUpload({
  files: filesProp,
  onFilesSelected,
  onReject,
  onRemove,
  accept,
  capture,
  multiple,
  maxSize,
  maxFiles,
  disabled,
  label,
  hint,
  error,
  required,
  optional,
  requiredText,
  optionalText,
  dropText = 'Drag files here or',
  dragActiveText = 'Drop files to add them',
  browseText = 'Browse files',
  removeLabel,
  uploadingText = (pct) => `Uploading… ${pct}%`,
  messages,
  id,
  className = '',
}: FileUploadProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const msg = { ...defaultMessages, ...messages };
  const controlled = filesProp !== undefined;
  const [own, setOwn] = useState<FileUploadItem[]>([]);
  const seq = useRef(0);
  const files = filesProp ?? own;

  const hintId = hint ? `${baseId}-hint` : undefined;
  const errorText = error ?? (problems.length ? problems.join(' ') : undefined);
  const errorId = errorText ? `${baseId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const handle = (list: FileList | File[] | null) => {
    if (!list || disabled) return;
    const incoming = Array.from(list);
    if (!incoming.length) return;
    const accepted: File[] = [];
    const rejected: FileRejection[] = [];
    let room = maxFiles === undefined ? Infinity : maxFiles - (!controlled && !multiple ? 0 : files.length);
    if (!multiple) room = Math.min(room, 1);
    for (const file of incoming) {
      if (!matchesAccept(file, accept)) {
        rejected.push({ file, reason: 'type', message: msg.wrongType(file.name, accept ?? '') });
      } else if (maxSize !== undefined && file.size > maxSize) {
        rejected.push({ file, reason: 'size', message: msg.tooLarge(file.name, maxSize) });
      } else if (accepted.length >= room) {
        rejected.push({ file, reason: 'count', message: msg.tooMany(file.name, maxFiles ?? 1) });
      } else {
        accepted.push(file);
      }
    }
    setProblems(rejected.map((r) => r.message));
    if (rejected.length) onReject?.(rejected);
    if (accepted.length) {
      if (!controlled) {
        const added = accepted.map((f) => ({ id: `${baseId}-${seq.current++}`, name: f.name, size: f.size, status: 'pending' as const }));
        setOwn((prev) => (multiple ? [...prev, ...added] : added));
      }
      onFilesSelected(accepted);
    }
  };
  const removeItem = (item: FileUploadItem) => {
    if (!controlled) setOwn((prev) => prev.filter((p) => p.id !== item.id));
    onRemove?.(item);
  };
  const canRemove = !!onRemove || !controlled;

  const zoneClasses = [
    'flex min-w-0 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors duration-150 ease-out motion-reduce:transition-none',
    disabled
      ? 'border-stroke bg-surface-sunken text-fg-disabled'
      : dragging
        ? 'border-stroke-focused bg-surface-selected-subtle text-fg-brand'
        : errorText
          ? 'border-stroke-danger bg-surface-raised text-fg'
          : 'border-stroke-input bg-surface-raised text-fg',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      {label && (
        <FieldLabel
          id={`${baseId}-label`}
          required={required}
          optional={optional && !required}
          requiredText={requiredText}
          optionalText={optionalText}
        >
          {label}
        </FieldLabel>
      )}
      <div
        role="group"
        aria-labelledby={label ? `${baseId}-label` : undefined}
        aria-label={label ? undefined : browseText}
        aria-describedby={describedBy}
        data-dragging={dragging || undefined}
        className={zoneClasses}
        onDragEnter={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handle(e.dataTransfer?.files ?? null);
        }}
      >
        <Upload width={24} height={24} aria-hidden="true" />
        {/* Nobody drags files on a phone: on touch the line goes and the button leads (it stays while a drag is active). */}
        <p className={`min-w-0 break-words text-sm ${dragging ? '' : 'pointer-coarse:hidden'}`}>{dragging ? dragActiveText : dropText}</p>
        <Button
          type="button"
          variant="secondary"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          aria-describedby={describedBy}
        >
          {browseText}
        </Button>
        {/* ds-exception: file input */}
        <input
          ref={inputRef}
          id={baseId}
          type="file"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          accept={accept}
          capture={capture}
          multiple={multiple}
          disabled={disabled}
          required={required && files.length === 0}
          data-testid="file-upload-input"
          onChange={(e) => {
            handle(e.target.files);
            e.target.value = ''; // allow re-selecting the same file
          }}
        />
      </div>
      {hint && (
        <p id={hintId} className="break-words text-sm text-fg-subtle">
          {hint}
        </p>
      )}
      <FieldMessage id={errorId} error={errorText} />
      {files.length > 0 && (
        <ul className="flex flex-col gap-1" aria-label={label ? `${label}: selected files` : 'Selected files'}>
          {files.map((f) => {
            const failed = f.status === 'error';
            const uploading = f.status === 'uploading';
            const pct = Math.round(Math.max(0, Math.min(1, f.progress ?? 0)) * 100);
            return (
              <li
                key={f.id}
                data-status={f.status ?? 'done'}
                className={`overflow-hidden rounded-md border ${
                  failed ? 'border-stroke-danger bg-surface-danger-subtle' : 'border-stroke bg-surface-sunken'
                }`}
              >
                <div className="flex items-center gap-2 py-1.5 pl-3 pr-1 text-sm">
                  {failed ? (
                    <AlertCircle width={16} height={16} className="shrink-0 text-fg-danger" aria-hidden="true" />
                  ) : f.status === 'done' ? (
                    <Check width={16} height={16} className="shrink-0 text-fg-success" aria-hidden="true" />
                  ) : (
                    <Paperclip width={16} height={16} className="shrink-0 text-fg-subtle" aria-hidden="true" />
                  )}
                  <span title={f.name} className={`min-w-0 flex-1 truncate font-medium ${failed ? 'text-fg-danger' : 'text-fg'}`}>
                    {f.name}
                  </span>
                  <span className={`shrink-0 text-sm tabular-nums ${uploading ? 'font-medium text-fg-brand' : 'text-fg-subtle'}`}>
                    {uploading ? uploadingText(pct) : formatFileSize(f.size)}
                  </span>
                  {canRemove && (
                    <button
                      type="button"
                      onClick={() => removeItem(f)}
                      disabled={disabled}
                      aria-label={removeLabel ? removeLabel(f.name) : `Remove ${f.name}`}
                      className={`relative inline-flex h-6 w-6 pointer-coarse:h-8 pointer-coarse:w-8 shrink-0 items-center justify-center rounded-md text-fg-subtle transition-colors duration-150 ease-out hover:bg-surface-neutral hover:text-fg active:bg-surface-neutral-press motion-reduce:transition-none disabled:cursor-not-allowed after:absolute after:-inset-1 pointer-coarse:after:-inset-1.5 after:content-[''] ${focusRing}`}
                    >
                      <X width={14} height={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {uploading && (
                  <div
                    role="progressbar"
                    aria-label={`Uploading ${f.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    className="h-1.5 w-full bg-surface-neutral-press"
                  >
                    <div className="h-full bg-action-primary transition-[width] duration-150 ease-out motion-reduce:transition-none" style={{ width: `${pct}%` }} />
                  </div>
                )}
                {failed && f.error && <p className="break-words px-3 pb-1.5 text-sm text-fg-danger">{f.error}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

FileUpload.displayName = 'FileUpload';
