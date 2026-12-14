import React from 'react';
import { Button } from './Button';
import type { ButtonProps } from './Button';
import { matchesAccept } from './FileUpload';

export interface FileButtonProps extends Omit<ButtonProps, 'onClick' | 'asChild' | 'as' | 'href' | 'type' | 'onChange'> {
  /** Ref that receives `{ open() }` so another control can open the file chooser. */
  openerRef?: React.MutableRefObject<{ open: () => void } | null>;
  /** Same syntax as the native input: `image/*,.pdf`. Files that do not match are not passed to `onFiles`. */
  accept?: string;
  /** Allow choosing several files at once. */
  multiple?: boolean;
  /** Called with the chosen files (always an array, one item unless `multiple`). */
  onFiles: (files: File[]) => void;
  /** Called with files dropped by the `accept` filter, so the caller can say why ("Only PDF files"). */
  onReject?: (files: File[]) => void;
  /** Alias of `isLoading`: keeps colour, label and width, shows a spinner, ignores clicks. */
  loading?: boolean;
  /** Passed to the file input, e.g. `environment` to open the camera on phones. */
  capture?: boolean | 'user' | 'environment';
}

/**
 * A Button that opens the native file chooser: the compact alternative to the FileUpload drop zone
 * for toolbars, forms and import actions. It IS a Button (all variants and sizes, same focus ring,
 * 44px on touch). Give it a visible label, or `aria-label` for `size="icon"`.
 */
export const FileButton = React.forwardRef<HTMLButtonElement, FileButtonProps>(
  ({ accept, multiple = false, onFiles, onReject, loading, isLoading, capture, disabled, openerRef, children, ...rest }, ref) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const busy = !!(loading ?? isLoading);
    // Lets another control (a menu item, a shortcut) open the file chooser: `openerRef.current?.open()`.
    React.useImperativeHandle(openerRef as React.Ref<{ open: () => void }> | undefined, () => ({
      open: () => {
        if (!busy && !disabled) inputRef.current?.click();
      },
    }), [busy, disabled]);

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const all = Array.from(e.target.files ?? []);
      // Clear it so choosing the same file again still fires a change.
      e.target.value = '';
      if (!all.length) return;
      const ok = all.filter((f) => matchesAccept(f, accept));
      const bad = all.filter((f) => !matchesAccept(f, accept));
      if (bad.length) onReject?.(bad);
      if (ok.length) onFiles(multiple ? ok : ok.slice(0, 1));
    };

    return (
      <>
        <Button
          ref={ref}
          type="button"
          isLoading={busy}
          disabled={disabled}
          {...rest}
          onClick={() => {
            if (!busy && !disabled) inputRef.current?.click();
          }}
        >
          {children}
        </Button>
        {/* ds-exception: file input */}
        <input
          ref={inputRef}
          type="file"
          hidden
          tabIndex={-1}
          aria-hidden="true"
          accept={accept}
          multiple={multiple}
          capture={capture}
          disabled={disabled}
          onChange={onChange}
          data-testid="file-button-input"
        />
      </>
    );
  },
);

FileButton.displayName = 'FileButton';
