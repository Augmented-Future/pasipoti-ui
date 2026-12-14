import * as React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { fieldFocus, fieldHover, fieldTransition } from './focusRing';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  /** May return a promise: the dialog shows loading and closes when it resolves. */
  onConfirm: () => void | Promise<void>;
  /** Name the thing instead: give `itemName` and the title becomes "Delete {itemName}?". */
  title?: string;
  /** Name of the thing being changed, e.g. "Term 2 report". Used in the default title and message. */
  itemName?: string;
  /** Replaces the default message. */
  message?: React.ReactNode;
  /** Danger only, with `itemName`: true says the thing can be restored, false (default) says it cannot. */
  reversible?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Accessible label for the X button. */
  closeLabel?: string;
  tone?: 'default' | 'danger';
  /** DangerZone style: the person must type this exact text before Confirm is enabled. */
  confirmText?: string;
  /** Label above the typing field. `{text}` is replaced by `confirmText`. */
  confirmTextLabel?: string;
  /** Shown if `onConfirm` fails; the dialog stays open so nothing is lost. */
  errorText?: string;
  zIndex?: number | string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  itemName,
  message,
  reversible = false,
  confirmLabel,
  cancelLabel = 'Cancel',
  closeLabel = 'Close',
  tone = 'default',
  confirmText,
  confirmTextLabel = 'Type {text} to confirm',
  errorText = 'That did not work. Check your connection and try again. Nothing was changed.',
  zIndex,
}) => {
  const [loading, setLoading] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [typed, setTyped] = React.useState('');
  const mounted = React.useRef(true);
  const inputId = React.useId();
  React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  React.useEffect(() => { if (!open) { setTyped(''); setFailed(false); } }, [open]);
  const danger = tone === 'danger';

  const shownTitle = title ?? (danger ? (itemName ? `Delete ${itemName}?` : 'Delete this?') : itemName ? `Confirm ${itemName}?` : 'Are you sure?');
  const shownConfirm = confirmLabel ?? (danger ? 'Delete' : 'Confirm');
  const shownMessage =
    message ??
    (danger && itemName
      ? reversible
        ? `${itemName} will be removed. You can restore it afterwards.`
        : `${itemName} will be removed for good. This cannot be undone.`
      : undefined);
  const matches = !confirmText || typed.trim() === confirmText;

  const handleConfirm = async () => {
    if (!matches || loading) return;
    setLoading(true);
    setFailed(false);
    try {
      await onConfirm();
      onClose();
    } catch {
      if (mounted.current) setFailed(true);
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => { if (!loading) onClose(); }}
      title={shownTitle}
      closeLabel={closeLabel}
      size="sm"
      zIndex={zIndex}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading} data-autofocus={danger && !confirmText ? '' : undefined}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={handleConfirm}
            isLoading={loading}
            disabled={!matches}
            data-autofocus={danger || confirmText ? undefined : ''}
          >
            {shownConfirm}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {shownMessage && <div className="break-words text-sm text-fg">{shownMessage}</div>}
        {confirmText && (
          <div>
            <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-fg">
              {confirmTextLabel.split('{text}').flatMap((part, i, arr) =>
                i < arr.length - 1 ? [part, <strong key={i} className="break-all font-semibold">{confirmText}</strong>] : [part],
              )}
            </label>
            <input
              id={inputId}
              data-autofocus=""
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleConfirm(); } }}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className={`h-11 w-full rounded-md border border-stroke-input bg-surface-raised px-3 text-base text-fg placeholder:text-fg-subtlest sm:text-sm ${fieldHover} ${fieldFocus} ${fieldTransition}`}
            />
          </div>
        )}
        {failed && (
          <p role="alert" className="rounded-md border border-stroke-danger bg-surface-danger-subtle px-3 py-2 text-sm text-fg">
            {errorText}
          </p>
        )}
      </div>
    </Modal>
  );
};
ConfirmDialog.displayName = 'PasipotiConfirmDialog';
