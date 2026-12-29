import { Button } from '../atoms/Button';
import { Icon } from '../atoms/Icon';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 p-4"
    >
      <div className="w-full max-w-md rounded-[var(--radius-sheet)] border border-outline-variant bg-surface shadow-[var(--shadow-overlay)]">
        <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3">
          <h2 id="confirm-dialog-title" className="text-[16px] font-semibold text-on-surface">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup dialog"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-on-surface-variant hover:bg-[var(--state-surface-hover)] cursor-pointer"
          >
            <Icon name="x" size={16} />
          </button>
        </div>
        <div className="px-4 py-3 text-[14px] text-on-surface-variant">{description}</div>
        <div className="flex items-center justify-end gap-2 border-t border-outline-variant bg-surface-container-low px-4 py-2.5 rounded-b-[var(--radius-sheet)]">
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
