interface ResetConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetConfirmModal({
  open,
  onCancel,
  onConfirm,
}: ResetConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="w-full max-w-sm bg-surface-container-lowest rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container text-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">
              restart_alt
            </span>
          </div>
          <div>
            <h2
              id="reset-modal-title"
              className="font-headline-sm text-headline-sm text-primary"
            >
              Reset SafeStart Routine?
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Clears all private browser storage on this device and starts a fresh SafeStart session.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-full bg-surface-container text-on-surface font-label-md font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-5 rounded-full bg-primary text-on-primary font-label-md font-semibold hover:bg-primary-container transition-colors cursor-pointer"
          >
            Reset Routine
          </button>
        </div>
      </div>
    </div>
  );
}
