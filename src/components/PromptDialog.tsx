import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Modal } from './Modal';
import { Button } from './Button';
import { Input } from './Input';

export interface PromptDialogProps {
  open: boolean;
  title: string;
  /** Visible label of the field (always shown: a placeholder is never the only label). */
  label: string;
  initialValue?: string;
  placeholder?: string;
  /** Return an error message to block submit and show it under the field, or nothing/null when the value is fine. */
  validate?: (value: string) => string | null | undefined | false;
  /** May return a promise: the button shows loading and the dialog closes (via `onClose`) when it resolves. */
  onSubmit: (value: string) => void | Promise<void>;
  onClose: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  closeLabel?: string;
  hint?: string;
  /** Shown when the field is empty and the form is submitted and no `validate` is given. */
  requiredText?: string;
  /** Shown if `onSubmit` throws something that is not an Error with a message (a thrown Error's own message wins). The dialog stays open and nothing typed is lost. */
  errorText?: string;
  zIndex?: number | string;
}

/*
 * Replaces window.prompt: a labelled field in a dialog. Enter submits, Escape cancels, a mistake is
 * explained under the field (not an alert), focus starts in the field with its text selected.
 */
export const PromptDialog: React.FC<PromptDialogProps> = ({
  open,
  title,
  label,
  initialValue = '',
  placeholder,
  validate,
  onSubmit,
  onClose,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  closeLabel = 'Close',
  hint,
  requiredText = 'Enter a value to continue.',
  errorText = 'That did not work. Check your connection and try again.',
  zIndex,
}) => {
  const [value, setValue] = React.useState(initialValue);
  const [error, setError] = React.useState<string | undefined>();
  const [busy, setBusy] = React.useState(false);
  const mounted = React.useRef(true);
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  React.useEffect(() => {
    if (open) {
      setValue(initialValue);
      setError(undefined);
      setBusy(false);
      // Select the starting text so typing replaces it.
      requestAnimationFrame(() => inputRef.current?.select());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = async () => {
    if (busy) return;
    const problem = validate ? validate(value) : value.trim() === '' ? requiredText : undefined;
    if (problem) {
      setError(problem);
      inputRef.current?.focus();
      return;
    }
    setBusy(true);
    try {
      await onSubmit(value);
    } catch (e) {
      // A thrown Error's message is shown as-is ("A folder named Reports already exists"); anything else gets the generic text.
      if (mounted.current) { setError(e instanceof Error && e.message ? e.message : errorText); setBusy(false); }
      return;
    }
    if (mounted.current) setBusy(false);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={() => { if (!busy) onClose(); }}
      title={title}
      size="sm"
      closeLabel={closeLabel}
      zIndex={zIndex}
      initialFocusRef={inputRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>{cancelLabel}</Button>
          <Button onClick={() => void submit()} isLoading={busy}>{confirmLabel}</Button>
        </>
      }
    >
      <form noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <Input
          ref={inputRef}
          label={label}
          value={value}
          placeholder={placeholder}
          hint={hint}
          error={error}
          autoComplete="off"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void submit();
            }
          }}
          onChange={(e) => { setValue(e.target.value); if (error) setError(undefined); }}
        />
        {/* Lets Enter submit in every browser even with one field. */}
        <button type="submit" hidden tabIndex={-1} aria-hidden="true" />
      </form>
    </Modal>
  );
};
PromptDialog.displayName = 'PasipotiPromptDialog';

export interface PromptOptions {
  title: string;
  label: string;
  initialValue?: string;
  placeholder?: string;
  hint?: string;
  validate?: PromptDialogProps['validate'];
  confirmLabel?: string;
  cancelLabel?: string;
  closeLabel?: string;
  requiredText?: string;
  zIndex?: number | string;
}

/**
 * Ask for one line of text; resolves with the text, or `null` when the person cancels.
 * Needs no provider: it mounts its own dialog, so it works from event handlers, stores and
 * anywhere else that is not inside a React render.
 */
export function prompt(options: PromptOptions): Promise<string | null> {
  if (typeof document === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const host = document.createElement('div');
    host.setAttribute('data-pasipoti-prompt', '');
    document.body.appendChild(host);
    const root = createRoot(host);
    let done = false;
    const finish = (result: string | null) => {
      if (done) return;
      done = true;
      resolve(result);
      // Close first so Modal restores focus, then unmount.
      render(false);
      setTimeout(() => { root.unmount(); host.remove(); }, 0);
    };
    const render = (open: boolean) => {
      root.render(
        <PromptDialog
          {...options}
          open={open}
          onSubmit={(v) => finish(v)}
          onClose={() => finish(null)}
        />,
      );
    };
    render(true);
  });
}

/** Returns the stable `prompt` function, so components read `const prompt = usePrompt()` like `useToast()`. */
export function usePrompt(): typeof prompt {
  return prompt;
}
