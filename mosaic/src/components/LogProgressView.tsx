import { useEffect, useState } from "react";
import {
  PRODUCTS,
  REACTION_OPTIONS,
  SKIN_PROOF_IMAGE_URL,
} from "../data/safestartData";
import { ProductId, ReactionId, SafeStartState } from "../types/safestart";
import { CompatibilityReport, isProductPausedToday } from "../utils/compatibility";
import { SafeImage } from "./SafeImage";

interface LogProgressViewProps {
  state: SafeStartState;
  compatibility: CompatibilityReport;
  onSaveLog: (payload: {
    productsUsed: ProductId[];
    reaction: ReactionId;
    note: string;
  }) => void;
  onDeleteLog: (id: string) => void;
}

const REACTION_BADGE_MAP: Record<
  ReactionId,
  { label: string; icon: string; className: string }
> = {
  comfortable: {
    label: "Comfortable",
    icon: "sentiment_satisfied",
    className: "bg-tertiary-container text-tertiary-fixed",
  },
  tingle: {
    label: "Mild Tingle",
    icon: "sentiment_neutral",
    className: "bg-surface-container text-on-surface",
  },
  tight: {
    label: "Tight / Dry",
    icon: "water_drop",
    className: "bg-secondary-fixed text-on-secondary-fixed",
  },
  irritated: {
    label: "Red / Irritated",
    icon: "local_fire_department",
    className: "bg-error-container text-on-error-container",
  },
};

export function LogProgressView({
  state,
  compatibility,
  onSaveLog,
  onDeleteLog,
}: LogProgressViewProps) {
  const effectiveDay = state.demoDay ?? state.cycleDay;

  const [checkedProducts, setCheckedProducts] = useState<ProductId[]>(() =>
    state.selectedProducts.filter((id) => !isProductPausedToday(id, state))
  );

  useEffect(() => {
    setCheckedProducts(
      state.selectedProducts.filter((id) => !isProductPausedToday(id, state))
    );
  }, [
    state.selectedProducts,
    state.groomingGuard.cream,
    state.groomingGuard.shave,
    state.groomingGuard.sun,
    state.sosActive,
  ]);
  const [selectedReaction, setSelectedReaction] =
    useState<ReactionId>("comfortable");
  const [skinNote, setSkinNote] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const toggleProductInLog = (id: ProductId) => {
    setCheckedProducts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    const validProducts = checkedProducts.filter(
      (id) => !isProductPausedToday(id, state)
    );
    onSaveLog({
      productsUsed: validProducts,
      reaction: selectedReaction,
      note: skinNote.trim(),
    });
    setSkinNote("");
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2600);
  };

  // SVG Ring Math (radius = 23 -> circumference = 2 * pi * 23 = 144.51)
  const circumference = 144.5;
  const dashOffset =
    circumference - (circumference * compatibility.stage1Percent) / 100;

  const latestTightOrIrritated = state.logs.find(
    (l) => l.reaction === "tight" || l.reaction === "irritated"
  );

  const isStage2Active = effectiveDay >= 10;

  return (
    <div className="flex flex-col w-full pb-8 space-y-6">
      {/* Header Section */}
      <section className="flex flex-col space-y-1 max-w-2xl">
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-secondary">
            monitoring
          </span>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
            Daily Routine Logging
          </span>
        </div>
        <h1 className="font-headline-lg-mobile sm:text-headline-lg text-primary tracking-tight text-balance">
          10-Second Shower Log
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Track skin feel to automatically tune your weekly active frequency.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: 1-Tap Logger + Smart Guard */}
        <div className="lg:col-span-6 space-y-5">
          {/* Interactive 1-Tap Logging Card */}
          <section className="bg-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-sm flex flex-col space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined material-symbols-filled text-[20px] text-primary">
                  water_drop
                </span>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  Today&apos;s Actives
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-outline bg-surface-container px-2.5 py-1 rounded-full tabular-nums">
                Day {effectiveDay} of 14
              </span>
            </div>

            {/* Product Checklist */}
            <div className="flex flex-col space-y-2.5">
              {PRODUCTS.filter((p) => state.selectedProducts.includes(p.id)).map(
                (product) => {
                  const isPaused = isProductPausedToday(product.id, state);
                  const isChecked =
                    !isPaused && checkedProducts.includes(product.id);

                  if (isPaused) {
                    return (
                      <div
                        key={product.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg bg-surface-container-high/40 opacity-80 min-h-[56px]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-5 h-5 rounded bg-outline-variant flex items-center justify-center text-surface-container-lowest shrink-0">
                            <span className="material-symbols-outlined text-[14px]">
                              pause
                            </span>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-label-lg text-label-lg text-on-surface line-through decoration-secondary truncate">
                              {product.name}
                            </span>
                            <span className="font-body-sm text-body-sm text-secondary font-medium truncate">
                              Automatic Rest Day (Barrier Guard)
                            </span>
                          </div>
                        </div>
                        <span className="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed-variant px-2.5 py-0.5 rounded-full font-semibold shrink-0">
                          Paused
                        </span>
                      </div>
                    );
                  }

                  return (
                    <label
                      key={product.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-lg bg-surface-container-low cursor-pointer transition-colors active:scale-[0.99] min-h-[56px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleProductInLog(product.id)}
                          className="w-5 h-5 rounded text-primary focus:ring-0 cursor-pointer accent-primary shrink-0"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-lg text-label-lg text-on-surface truncate">
                            {product.name}
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                            {product.logSubtitle}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`material-symbols-outlined text-[20px] shrink-0 ${
                          isChecked
                            ? "material-symbols-filled text-on-tertiary-fixed-variant"
                            : "text-outline-variant"
                        }`}
                      >
                        check_circle
                      </span>
                    </label>
                  );
                }
              )}
            </div>

            {/* Sensation Selector */}
            <div className="flex flex-col space-y-2.5 pt-1">
              <div className="font-label-lg text-label-lg text-primary flex items-center justify-between gap-2">
                <span>How did your skin feel after today&apos;s shower?</span>
                <span className="font-label-sm text-label-sm text-outline shrink-0">
                  Select one
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {REACTION_OPTIONS.map((option) => {
                  const isSelected = selectedReaction === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedReaction(option.id)}
                      className={`flex items-center gap-2.5 p-3 min-h-[56px] rounded-xl text-left transition-all active:scale-95 cursor-pointer ${
                        isSelected
                          ? "bg-tertiary-container text-tertiary-fixed shadow-sm"
                          : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[22px] shrink-0 ${
                          isSelected
                            ? "material-symbols-filled text-tertiary-fixed"
                            : "text-secondary"
                        }`}
                      >
                        {option.icon}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label-md text-label-md font-semibold truncate leading-tight">
                          {option.label}
                        </span>
                        <span
                          className={`font-label-sm text-[10px] truncate ${
                            isSelected
                              ? "text-tertiary-fixed-dim opacity-90"
                              : "text-outline"
                          }`}
                        >
                          {option.subtitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Note Field */}
            <div className="flex flex-col space-y-1.5">
              <label
                htmlFor="skin-note"
                className="font-label-sm text-label-sm text-outline"
              >
                Optional Skin Note
              </label>
              <div className="relative">
                <input
                  id="skin-note"
                  type="text"
                  value={skinNote}
                  onChange={(e) => setSkinNote(e.target.value)}
                  placeholder="e.g. Back acne feels less tender today, no sting..."
                  className="w-full h-12 px-3.5 pr-10 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container transition-all font-body-sm text-body-sm"
                />
                <span className="material-symbols-outlined absolute right-3 top-3 text-outline text-[20px] pointer-events-none">
                  edit_note
                </span>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={handleSubmit}
              className={`w-full min-h-[48px] rounded-full font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] cursor-pointer ${
                justSaved
                  ? "bg-tertiary-container text-tertiary-fixed"
                  : "bg-primary hover:bg-primary-container text-on-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                check_circle
              </span>
              <span>
                {justSaved
                  ? "Log Saved · Adaptive Plan Updated"
                  : "Save Today's Log"}
              </span>
            </button>
          </section>

          {/* Adaptive Routine Alert (Dynamic Feedback) */}
          <section className="bg-surface-container rounded-xl p-4 shadow-sm flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center shrink-0 text-on-secondary-fixed">
              <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                auto_fix_high
              </span>
            </div>
            <div className="flex flex-col space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-headline-sm text-headline-sm text-primary">
                  Automatic Barrier Adjustment
                </h3>
                <span className="bg-secondary text-on-secondary font-label-sm text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Smart Guard
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                {selectedReaction === "tight" || selectedReaction === "irritated" ? (
                  <>
                    Logging{" "}
                    <span className="font-semibold text-primary">
                      &ldquo;{REACTION_BADGE_MAP[selectedReaction].label}&rdquo;
                    </span>{" "}
                    will automatically schedule a moisturizing recovery buffer before your next acid shower.
                  </>
                ) : latestTightOrIrritated ? (
                  <>
                    Based on your{" "}
                    <span className="font-semibold text-primary">
                      &ldquo;{REACTION_BADGE_MAP[latestTightOrIrritated.reaction].label}&rdquo;
                    </span>{" "}
                    log ({latestTightOrIrritated.dateLabel}), SafeStart automatically scheduled a moisturizing recovery day. Your skin barrier response is now normalized.
                  </>
                ) : (
                  <>
                    All recent logs show calm barrier comfort. Keep your steady{" "}
                    <span className="font-semibold text-primary">
                      {compatibility.weeklyTarget}x / week
                    </span>{" "}
                    cadence through Day 14.
                  </>
                )}
              </p>
            </div>
          </section>
        </div>

        {/* Right Column: Milestones Roadmap + Barrier Score + History */}
        <div className="lg:col-span-6 space-y-5">
          {/* Visual 3-Stage Milestone Progress Roadmap */}
          <section className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-secondary">
                  timeline
                </span>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  Skin Milestones Roadmap
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-secondary font-medium">
                14-Day Cycle
              </span>
            </div>

            {/* Visual Progress Ring Card */}
            <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                    <circle
                      cx="28"
                      cy="28"
                      fill="none"
                      r="23"
                      stroke="#f7dbec"
                      strokeWidth="5"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      fill="none"
                      r="23"
                      stroke="#7f4f71"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                      strokeWidth="5"
                      className="transition-all duration-500"
                    />
                  </svg>
                  <span className="absolute font-label-md text-label-md text-primary font-bold tabular-nums">
                    {compatibility.stage1Percent}%
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-headline-sm text-[17px] text-primary leading-tight">
                    {compatibility.stage1Percent >= 100
                      ? "Stage 1 Complete"
                      : "Stage 1 Nearing Complete"}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                    {compatibility.stage1DaysLogged} of 10 adaptation days logged
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex flex-col items-end">
                <span className="font-label-sm text-label-sm text-secondary font-semibold">
                  Micro-exfoliation on track
                </span>
              </div>
            </div>

            {/* 3-Stage Cards Timeline */}
            <div className="flex flex-col space-y-3 relative">
              <div
                className="absolute left-8 top-6 bottom-6 w-0.5 bg-surface-container-highest"
                aria-hidden="true"
              />

              {/* Stage 1 */}
              <div className="relative z-10 flex items-start gap-3 bg-surface-container-lowest rounded-xl p-4 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">
                    verified
                  </span>
                </div>
                <div className="flex flex-col flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <h3 className="font-label-lg text-label-lg text-primary font-semibold">
                      Stage 1: Barrier Adaptation
                    </h3>
                    <span className="font-label-sm text-label-sm bg-tertiary-container text-tertiary-fixed px-2.5 py-0.5 rounded-full font-medium tabular-nums">
                      {isStage2Active ? "COMPLETED" : `CURRENT · ${compatibility.stage1Percent}%`}
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Building active tolerance without barrier disruption. Zero excessive redness detected.
                  </p>
                </div>
              </div>

              {/* Stage 2 */}
              <div
                className={`relative z-10 flex items-start gap-3 rounded-xl p-4 shadow-sm ${
                  isStage2Active
                    ? "bg-surface-container-lowest ring-1 ring-primary/15"
                    : "bg-surface-container-low"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    isStage2Active
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-high text-primary"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    texture
                  </span>
                </div>
                <div className="flex flex-col flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">
                      Stage 2: Texture Smoothing
                    </h3>
                    <span
                      className={`font-label-sm text-label-sm px-2.5 py-0.5 rounded-full ${
                        isStage2Active
                          ? "bg-tertiary-container text-tertiary-fixed font-medium"
                          : "bg-surface-container-highest text-on-surface-variant"
                      }`}
                    >
                      {isStage2Active ? "ACTIVE · WEEK 2" : "UPCOMING · WEEK 2–3"}
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Salicylic acid unclogs keratin plugs; noticeable reduction in rough strawberry skin bumps.
                  </p>
                </div>
              </div>

              {/* Stage 3 */}
              <div className="relative z-10 flex items-start gap-3 bg-surface-container-lowest/80 rounded-xl p-4 shadow-sm opacity-85">
                <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-outline shrink-0">
                  <span className="material-symbols-outlined text-[18px]">
                    lock
                  </span>
                </div>
                <div className="flex flex-col flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <h3 className="font-label-lg text-label-lg text-on-surface-variant font-medium">
                      Stage 3: Clinical Maintenance
                    </h3>
                    <span className="font-label-sm text-label-sm bg-surface-container text-outline px-2.5 py-0.5 rounded-full">
                      LOCKED · MONTH 2+
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-outline">
                    Sustained even tone, reduced dark spots, long-lasting arm and torso smoothness.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Barrier Confidence Score Banner */}
          <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-surface-container">
              <SafeImage
                src={SKIN_PROOF_IMAGE_URL}
                alt="Healthy hydrated skin barrier texture along collarbone"
                fallbackIcon="verified"
              />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Barrier Confidence Score
              </span>
              <span className="font-headline-sm text-headline-sm text-primary leading-tight tabular-nums">
                {compatibility.barrierScore}
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                {compatibility.barrierSubtitle}
              </p>
            </div>
          </section>

          {/* Chronological Feed of Past Private Logs */}
          <section className="flex flex-col space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-sm text-headline-sm text-primary">
                Private Log History
              </h2>
              <span className="font-label-sm text-label-sm text-outline flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">
                  lock
                </span>
                <span>On-Device · {state.logs.length} entries</span>
              </span>
            </div>

            <div className="flex flex-col space-y-2.5">
              {state.logs.map((entry) => {
                const badge = REACTION_BADGE_MAP[entry.reaction];
                return (
                  <article
                    key={entry.id}
                    className="bg-surface-container-lowest rounded-xl p-3.5 shadow-sm flex flex-col space-y-2 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label-md text-label-md font-semibold text-primary">
                        {entry.dateLabel}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-label-sm text-[11px] px-2.5 py-0.5 rounded-full flex items-center gap-1 ${badge.className}`}
                        >
                          <span className="material-symbols-outlined text-[12px]">
                            {badge.icon}
                          </span>
                          <span>{badge.label}</span>
                        </span>
                        {!entry.id.startsWith("log-") && !entry.id.startsWith("demo-") && (
                          <button
                            type="button"
                            onClick={() => onDeleteLog(entry.id)}
                            aria-label="Delete log entry"
                            className="p-1 text-outline hover:text-error cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[15px]">
                              close
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface">
                      {entry.routineSummary}
                    </p>
                    {entry.note && (
                      <p className="font-body-sm text-[12px] text-on-surface-variant italic">
                        &ldquo;{entry.note}&rdquo;
                      </p>
                    )}
                    {entry.tags.length > 0 && (
                      <div className="flex items-center flex-wrap gap-1.5 pt-0.5 text-[11px] text-on-surface-variant">
                        {entry.tags.map((tag, idx) => (
                          <span
                            key={`${entry.id}-tag-${idx}`}
                            className="bg-surface-container-low px-2 py-0.5 rounded-md"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
