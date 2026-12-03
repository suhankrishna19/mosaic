import {
  CONCERN_OPTIONS,
  SENSITIVITY_OPTIONS,
} from "../data/safestartData";
import { SafeStartState } from "../types/safestart";
import {
  formatSelectedProductNames,
  getHairRemovalLabel,
} from "../utils/compatibility";

interface ProfileDrawerProps {
  open: boolean;
  state: SafeStartState;
  weeklyTarget: number;
  onClose: () => void;
  onGoToFitCheck: () => void;
  onRemoveNote: (index: number) => void;
}

export function ProfileDrawer({
  open,
  state,
  weeklyTarget,
  onClose,
  onGoToFitCheck,
  onRemoveNote,
}: ProfileDrawerProps) {
  if (!open) return null;

  const productNames = formatSelectedProductNames(state.selectedProducts);
  const sensitivityLabel =
    SENSITIVITY_OPTIONS.find((s) => s.id === state.sensitivity)?.label ??
    "Normal / Combo";
  const concernLabels = state.concerns
    .map((id) => CONCERN_OPTIONS.find((c) => c.id === id)?.label)
    .filter((v): v is string => Boolean(v));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-primary/40 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-drawer-title"
    >
      <div className="w-full max-w-lg bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-6 shadow-xl space-y-5 max-h-[88vh] overflow-y-auto">
        <div className="w-10 h-1.5 bg-outline-variant/50 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">
                person
              </span>
            </div>
            <div>
              <h2
                id="profile-drawer-title"
                className="font-headline-sm text-headline-sm text-primary"
              >
                Your SafeStart Skin Profile
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Stored privately on this browser · Day {state.demoDay ?? state.cycleDay} of 14
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile drawer"
            className="w-10 h-10 rounded-full flex items-center justify-center text-outline hover:bg-surface-container cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-surface-container-low">
            <span className="text-[11px] font-label-sm text-outline">
              Barrier Sensitivity
            </span>
            <p className="font-label-lg text-primary font-semibold mt-0.5">
              {sensitivityLabel}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-surface-container-low">
            <span className="text-[11px] font-label-sm text-outline">
              Weekly Active Target
            </span>
            <p className="font-label-lg text-primary font-semibold mt-0.5 tabular-nums">
              {state.weeklyCompleted} of {weeklyTarget} sessions
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-label-md text-primary font-semibold">
            Active Regimen &amp; Focus
          </h3>
          <div className="p-3.5 rounded-xl bg-surface-container-low space-y-2 text-body-sm">
            <div>
              <span className="text-outline">Products: </span>
              <span className="text-on-surface font-medium">
                {productNames.length > 0 ? productNames.join(" · ") : "None selected"}
              </span>
            </div>
            <div>
              <span className="text-outline">Concerns: </span>
              <span className="text-on-surface font-medium">
                {concernLabels.length > 0 ? concernLabels.join(" · ") : "General care"}
              </span>
            </div>
            <div>
              <span className="text-outline">Hair Removal: </span>
              <span className="text-on-surface font-medium">
                {getHairRemovalLabel(state.hairRemoval)}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-label-md text-primary font-semibold">
              Saved Coach Notes
            </h3>
            <span className="text-[11px] text-outline tabular-nums">
              {state.savedNotes.length} saved
            </span>
          </div>
          {state.savedNotes.length === 0 ? (
            <p className="p-3.5 rounded-xl bg-surface-container-low text-body-sm text-outline">
              No saved guidance notes yet. Tap “Save to notes” on any AI Coach card.
            </p>
          ) : (
            <ul className="space-y-2">
              {state.savedNotes.map((note, idx) => (
                <li
                  key={`${idx}-${note.slice(0, 12)}`}
                  className="flex items-start justify-between gap-2 p-3 rounded-xl bg-surface-container-low text-body-sm text-on-surface"
                >
                  <span>{note}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveNote(idx)}
                    aria-label="Remove saved note"
                    className="text-outline hover:text-error p-1 cursor-pointer shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      delete
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={onGoToFitCheck}
          className="w-full min-h-[44px] rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-lg font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">tune</span>
          <span>Recalibrate 30-Sec Fit Check</span>
        </button>
      </div>
    </div>
  );
}
