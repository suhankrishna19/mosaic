interface SOSModalProps {
  open: boolean;
  sosActive: boolean;
  onClose: () => void;
  onActivateSOS: () => void;
  onDeactivateSOS: () => void;
  onAskCoach: () => void;
}

export function SOSModal({
  open,
  sosActive,
  onClose,
  onActivateSOS,
  onDeactivateSOS,
  onAskCoach,
}: SOSModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-primary/40 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
    >
      <div className="w-full max-w-lg bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">
                healing
              </span>
            </div>
            <div>
              <h2
                id="sos-modal-title"
                className="font-headline-sm text-headline-sm text-primary"
              >
                Emergency Skin SOS &amp; Flush Protocol
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Immediate calming steps if you feel stinging, burning, or redness
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SOS protocol"
            className="w-10 h-10 rounded-full flex items-center justify-center text-outline hover:bg-surface-container cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <ol className="space-y-3">
          <li className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low">
            <span className="w-6 h-6 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <div>
              <p className="font-label-md text-primary font-semibold">
                Cool Water Rinse (60–90 Seconds)
              </p>
              <p className="font-body-sm text-on-surface-variant mt-0.5">
                Flush the area with cool—never hot—water to dilute residual AHA/BHA acids. Do not scrub with a loofah or soap bar.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low">
            <span className="w-6 h-6 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <div>
              <p className="font-label-md text-primary font-semibold">
                Pat Dry &amp; Apply Pure Barrier Seal
              </p>
              <p className="font-body-sm text-on-surface-variant mt-0.5">
                Gently pat with a soft towel. Apply a bland ceramide balm, plain petroleum jelly, or 10% Niacinamide Lotion (if zero stinging).
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low">
            <span className="w-6 h-6 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <div>
              <p className="font-label-md text-primary font-semibold">
                48–72 Hour Acid Pause
              </p>
              <p className="font-body-sm text-on-surface-variant mt-0.5">
                Pause both 1% Salicylic Body Wash and 4% AHA BHA Roll-On until skin returns completely to baseline comfort.
              </p>
            </div>
          </li>
        </ol>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          {!sosActive ? (
            <button
              type="button"
              onClick={onActivateSOS}
              className="flex-1 min-h-[44px] px-4 rounded-full bg-error text-on-error font-label-md font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                lock_clock
              </span>
              <span>Activate 72h Barrier-Only Reset</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onDeactivateSOS}
              className="flex-1 min-h-[44px] px-4 rounded-full bg-tertiary-container text-tertiary-fixed font-label-md font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                check_circle
              </span>
              <span>Resume Normal Routine Guard</span>
            </button>
          )}
          <button
            type="button"
            onClick={onAskCoach}
            className="min-h-[44px] px-4 rounded-full bg-surface-container text-primary font-label-md font-semibold flex items-center justify-center gap-1.5 hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary">
              smart_toy
            </span>
            <span>Ask AI Coach</span>
          </button>
        </div>
      </div>
    </div>
  );
}
