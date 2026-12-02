import { PRODUCTS } from "../data/safestartData";
import { GroomingGuardState, ProductId, SafeStartState } from "../types/safestart";
import { CompatibilityReport, isProductPausedToday } from "../utils/compatibility";
import { SafeImage } from "./SafeImage";

interface TodayRoutineViewProps {
  state: SafeStartState;
  compatibility: CompatibilityReport;
  onToggleGuard: (key: keyof GroomingGuardState) => void;
  onToggleStepComplete: (productId: ProductId) => void;
  onCompleteRoutine: () => void;
  onOpenSOS: () => void;
  onGoToFitCheck: () => void;
}

export function TodayRoutineView({
  state,
  compatibility,
  onToggleGuard,
  onToggleStepComplete,
  onCompleteRoutine,
  onOpenSOS,
  onGoToFitCheck,
}: TodayRoutineViewProps) {
  const effectiveDay = state.demoDay ?? state.cycleDay;
  const isAcidLocked = compatibility.hasLockout;
  const activeProducts = PRODUCTS.filter((p) =>
    state.selectedProducts.includes(p.id)
  );
  const progressPercent = Math.min(
    100,
    Math.round((state.weeklyCompleted / compatibility.weeklyTarget) * 100)
  );

  const is48hLockout =
    state.sosActive || state.groomingGuard.cream || state.groomingGuard.sun;

  const heroStatusText = state.sosActive
    ? "Barrier Reset Active"
    : state.groomingGuard.cream
      ? "48h Acid Lockout Active"
      : state.groomingGuard.sun
        ? "Gentle Recovery Day"
        : state.groomingGuard.shave
          ? "24h Underarm Pause"
          : "Safe for Actives Today";

  const heroDescription = state.sosActive
    ? "Emergency SOS recovery is active. Skip exfoliating acids and soothe with pure hydration."
    : state.groomingGuard.cream
      ? "Hair removal cream logged. Both AHA/BHA acids are paused for 48 hours—Niacinamide Lotion & SPF50+ stay safe."
      : state.groomingGuard.sun
        ? "Sun sensitivity detected. Focus strictly on cool rinses, 10% Niacinamide sealing, and SPF50+."
        : state.groomingGuard.shave
          ? "Recent shaving logged. Keep leave-on underarm acids paused for 24h while barrier calms."
          : "Your barrier is hydrated and resilient. Today is an active shower day.";

  return (
    <div className="flex flex-col w-full pb-8 space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        {/* Left Column: Hero Card + Pre-Shower Safety Guard */}
        <div className="lg:col-span-5 space-y-5">
          {/* 1. Barrier Status & Hero Card */}
          <section className="bg-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-sm relative overflow-hidden transition-all duration-300">
            <div className="absolute -right-12 -top-12 w-40 h-40 bg-tertiary-fixed/30 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10 flex flex-col space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-label-sm text-[11px] tracking-wider uppercase text-outline tabular-nums">
                  TODAY&apos;S BARRIER STATUS · DAY {effectiveDay} OF 14
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-[11px] font-semibold shrink-0 ${
                    is48hLockout
                      ? "bg-error-container text-on-error-container"
                      : state.groomingGuard.shave
                        ? "bg-secondary-fixed text-on-secondary-fixed"
                        : "bg-tertiary-container text-on-tertiary-container"
                  }`}
                >
                  <span className="material-symbols-outlined text-[13px]">
                    {isAcidLocked ? "shield" : "verified_user"}
                  </span>
                  <span>{heroStatusText}</span>
                </span>
              </div>

              <div className="pt-0.5">
                <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary tracking-tight text-balance">
                  {compatibility.stageLabel}
                </h1>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  {heroDescription}
                </p>
              </div>

              {/* Metric / Target Progress */}
              <div className="mt-1 bg-surface-container-low rounded-lg p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-md text-label-md text-on-surface font-semibold">
                    Active Target: {compatibility.weeklyTarget}x / week
                  </span>
                  <span className="font-label-sm text-label-sm text-secondary font-semibold tabular-nums">
                    {state.weeklyCompleted} of {compatibility.weeklyTarget} Completed
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className="h-full bg-secondary rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-outline pt-0.5">
                  <span>Sun: Salicylic Wash</span>
                  <span className="font-medium text-primary">Tue: Active Day</span>
                  <span>Fri: Target Step</span>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Conflict Guard: 1-Tap Quick Grooming Check */}
          <section className="bg-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-sm space-y-3">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  shield
                </span>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  Pre-Shower Safety Guard
                </h2>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Chemical depilatories or micro-nicks temporarily lower skin tolerance. Any grooming in the last 48h?
              </p>
            </div>

            {/* Toggle Rows */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              {/* Hair Removal Cream */}
              <button
                type="button"
                aria-pressed={state.groomingGuard.cream}
                onClick={() => onToggleGuard("cream")}
                className={`group w-full min-h-[56px] flex items-center justify-between gap-3 p-3 rounded-lg text-left transition-all active:scale-[0.99] cursor-pointer ${
                  state.groomingGuard.cream
                    ? "bg-surface-container"
                    : "bg-surface-container-low hover:bg-surface-container"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[20px] shrink-0 ${
                      state.groomingGuard.cream ? "text-error" : "text-outline"
                    }`}
                  >
                    {state.groomingGuard.cream ? "warning" : "spa"}
                  </span>
                  <div className="min-w-0">
                    <div className="font-label-md text-label-md text-primary font-semibold truncate">
                      Used Hair Removal Cream
                    </div>
                    <div
                      className={`text-[11px] font-body-sm truncate ${
                        state.groomingGuard.cream ? "text-error" : "text-outline"
                      }`}
                    >
                      {state.groomingGuard.cream
                        ? "48h Safety Buffer locking both AHA/BHA acids"
                        : "No depilatory chemical stress reported"}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-label-sm font-semibold shrink-0 whitespace-nowrap ${
                    state.groomingGuard.cream
                      ? "bg-error-container text-on-error-container"
                      : "bg-surface-container-highest text-outline"
                  }`}
                >
                  {state.groomingGuard.cream ? "Lockout ON" : "Clear"}
                </span>
              </button>

              {/* Shaved or Waxed */}
              <button
                type="button"
                aria-pressed={state.groomingGuard.shave}
                onClick={() => onToggleGuard("shave")}
                className={`group w-full min-h-[56px] flex items-center justify-between gap-3 p-3 rounded-lg text-left transition-all active:scale-[0.99] cursor-pointer ${
                  state.groomingGuard.shave
                    ? "bg-surface-container"
                    : "bg-surface-container-low hover:bg-surface-container"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[20px] shrink-0 ${
                      state.groomingGuard.shave ? "text-secondary" : "text-outline"
                    }`}
                  >
                    content_cut
                  </span>
                  <div className="min-w-0">
                    <div className="font-label-md text-label-md text-on-surface font-semibold truncate">
                      Shaved or Waxed Razor Area
                    </div>
                    <div className="text-[11px] font-body-sm text-outline truncate">
                      {state.groomingGuard.shave
                        ? "Wait 12–24h before leave-on underarm acids"
                        : "Micro-abrasion detection buffer"}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-label-sm font-semibold shrink-0 whitespace-nowrap ${
                    state.groomingGuard.shave
                      ? "bg-secondary-fixed text-on-secondary-fixed"
                      : "bg-surface-container-highest text-outline"
                  }`}
                >
                  {state.groomingGuard.shave ? "Caution" : "Clear"}
                </span>
              </button>

              {/* Sunburn or Flaking Redness */}
              <button
                type="button"
                aria-pressed={state.groomingGuard.sun}
                onClick={() => onToggleGuard("sun")}
                className={`group w-full min-h-[56px] flex items-center justify-between gap-3 p-3 rounded-lg text-left transition-all active:scale-[0.99] cursor-pointer ${
                  state.groomingGuard.sun
                    ? "bg-surface-container"
                    : "bg-surface-container-low hover:bg-surface-container"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[20px] shrink-0 ${
                      state.groomingGuard.sun ? "text-error" : "text-outline"
                    }`}
                  >
                    flare
                  </span>
                  <div className="min-w-0">
                    <div className="font-label-md text-label-md text-on-surface font-semibold truncate">
                      Sunburn or Flaking Redness
                    </div>
                    <div
                      className={`text-[11px] font-body-sm truncate ${
                        state.groomingGuard.sun ? "text-error" : "text-outline"
                      }`}
                    >
                      {state.groomingGuard.sun
                        ? "All exfoliating acids paused for barrier calm"
                        : "High sensitivity barrier alert"}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-label-sm font-semibold shrink-0 whitespace-nowrap ${
                    state.groomingGuard.sun
                      ? "bg-error-container text-on-error-container"
                      : "bg-surface-container-highest text-outline"
                  }`}
                >
                  {state.groomingGuard.sun ? "Alert ON" : "Clear"}
                </span>
              </button>
            </div>

            {/* Live Conflict Status Alert Banner */}
            {isAcidLocked && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-error-container text-on-error-container mt-1">
                <span className="material-symbols-outlined text-[19px] shrink-0 text-error mt-0.5">
                  lock_clock
                </span>
                <div className="flex-1">
                  <p className="font-label-md text-label-md font-semibold text-on-error-container">
                    {is48hLockout
                      ? "Automatic 48-Hour Acid Pause Active"
                      : "24-Hour Underarm Acid Buffer Active"}
                  </p>
                  <p className="font-body-sm text-[12px] leading-snug text-on-surface-variant mt-0.5">
                    {compatibility.lockoutReason}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Application Sequence + CTAs */}
        <div className="lg:col-span-7 space-y-4">
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  Today&apos;s Application Sequence
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Be Bodywise Clinically Prescribed Flow
                </p>
              </div>
              <span className="text-[11px] font-label-sm text-outline uppercase tracking-wider tabular-nums">
                {activeProducts.length} {activeProducts.length === 1 ? "Step" : "Steps"}
              </span>
            </div>

            {activeProducts.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm text-center space-y-3">
                <p className="font-body-md text-on-surface-variant">
                  No products are currently selected in your SafeStart plan.
                </p>
                <button
                  type="button"
                  onClick={onGoToFitCheck}
                  className="min-h-[44px] px-5 rounded-full bg-primary text-on-primary font-label-md font-semibold cursor-pointer"
                >
                  Open 30-Sec Fit Check
                </button>
              </div>
            ) : (
              activeProducts.map((product, idx) => {
                const isRollOn = product.id === "aha-rollon";
                const stepPaused = isProductPausedToday(product.id, state);
                const isDone =
                  !stepPaused && state.completedStepsToday.includes(product.id);

                if (stepPaused) {
                  return (
                    <div
                      key={product.id}
                      className="bg-surface-container-lowest rounded-xl p-4 shadow-sm space-y-3 relative overflow-hidden border border-secondary-container/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex gap-3 min-w-0">
                          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-white p-1 border border-outline-variant/30 relative flex items-center justify-center">
                            <SafeImage
                              src={product.todayImage}
                              alt={product.name}
                              className="w-full h-full object-contain opacity-65"
                              fallbackIcon="lock"
                            />
                            <div className="absolute inset-0 bg-secondary-container/25 flex items-center justify-center">
                              <span className="material-symbols-outlined text-secondary text-[22px]">
                                lock
                              </span>
                            </div>
                          </div>
                          <div className="min-w-0">
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-[10px] mb-1">
                              <span className="material-symbols-outlined text-[12px]">
                                pause_circle
                              </span>
                              <span>{is48hLockout ? "PAUSED · 48H SAFETY BUFFER" : "PAUSED · 24H BUFFER"}</span>
                            </div>
                            <h3 className="font-label-lg text-label-lg text-primary font-semibold line-clamp-2 leading-snug">
                              {product.name}
                            </h3>
                            <span className="inline-flex items-center gap-1 text-[11px] font-label-sm text-secondary">
                              <span className="material-symbols-outlined text-[13px]">
                                timer
                              </span>
                              <span>{is48hLockout ? "Resumes after 48h buffer" : "Resumes after 24h"}</span>
                            </span>
                          </div>
                        </div>
                        <div
                          aria-label="Step locked indicator"
                          className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-outline shrink-0"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            lock
                          </span>
                        </div>
                      </div>
                      <div className="bg-surface-container-low rounded-lg p-3 text-[12px] font-body-sm leading-relaxed text-on-surface-variant">
                        <span className="text-secondary font-semibold">
                          Safety Override Active:
                        </span>{" "}
                        {state.groomingGuard.cream
                          ? "Depilatory hair removal cream is highly alkaline and temporarily thins your barrier. Both AHA/BHA acids are paused for 48 hours to prevent painful 2–3 day chemical rashes. Niacinamide Lotion & SPF50+ stay safe."
                          : state.groomingGuard.shave && isRollOn
                            ? "Recent shaving creates micro-nicks. Pause leave-on 4% AHA BHA Roll-On for 24 hours to prevent stinging."
                            : "Barrier sensitivity recovery is active. Skip exfoliating acids today and seal with 10% Niacinamide Lotion & SPF50+ instead."}
                      </div>
                    </div>
                  );
                }

                const stepBadgeLabel =
                  product.id === "niacinamide-lotion"
                    ? "SAFE TODAY · SOOTHE & SEAL"
                    : product.id === "sunscreen"
                      ? "SAFE TODAY · UV PROTECTION"
                      : isRollOn
                        ? "SAFE TO USE TODAY · STEP " + (idx + 1)
                        : "USE TODAY · STEP " + (idx + 1);

                return (
                  <div
                    key={product.id}
                    className="bg-surface-container-lowest rounded-xl p-4 shadow-sm space-y-3 transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex gap-3 min-w-0">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-white p-1 border border-outline-variant/30 flex items-center justify-center">
                          <SafeImage
                            src={product.todayImage}
                            alt={product.name}
                            className="w-full h-full object-contain"
                            fallbackIcon={product.id === "sunscreen" ? "wb_sunny" : "water_drop"}
                          />
                        </div>
                        <div className="min-w-0">
                          <div
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label-sm text-[10px] mb-1 ${
                              product.id === "niacinamide-lotion" || product.id === "sunscreen"
                                ? "bg-tertiary-fixed text-on-tertiary-fixed font-semibold"
                                : "bg-tertiary-container text-on-tertiary-container"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[12px]">
                              {product.id === "sunscreen"
                                ? "wb_sunny"
                                : product.id === "niacinamide-lotion"
                                  ? "verified"
                                  : "check_circle"}
                            </span>
                            <span>{stepBadgeLabel}</span>
                          </div>
                          <h3 className="font-label-lg text-label-lg text-primary font-semibold line-clamp-2 leading-snug">
                            {product.name}
                          </h3>
                          <span className="inline-flex items-center gap-1 text-[11px] font-label-sm text-outline">
                            <span className="material-symbols-outlined text-[13px]">
                              {product.stepTimingIcon}
                            </span>
                            <span>{product.stepTiming}</span>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleStepComplete(product.id)}
                        aria-label={`Mark ${product.name} ${isDone ? "incomplete" : "complete"}`}
                        aria-pressed={isDone}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer shrink-0 ${
                          isDone
                            ? "bg-primary text-on-primary shadow-sm"
                            : "bg-surface-container-high text-primary hover:bg-surface-container-highest"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          done
                        </span>
                      </button>
                    </div>
                    <div className="bg-surface-container-low rounded-lg p-3 text-on-surface-variant text-[12px] font-body-sm leading-relaxed">
                      <strong className="text-on-surface font-medium">
                        Instructions:
                      </strong>{" "}
                      {product.instructions}
                    </div>
                  </div>
                );
              })
            )}
          </section>

          {/* 4. Quick Action Buttons & Skin SOS */}
          <section className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={onCompleteRoutine}
              className="w-full min-h-[48px] rounded-full bg-primary-container hover:bg-primary text-on-primary flex items-center justify-center gap-2 font-label-lg text-label-lg shadow-md active:scale-[0.98] transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                check_circle
              </span>
              <span>Mark Routine Complete (+ Log Shower)</span>
            </button>

            <button
              type="button"
              onClick={onOpenSOS}
              className="w-full min-h-[44px] rounded-full bg-surface-container-lowest text-secondary flex items-center justify-center gap-1.5 font-label-md text-label-md active:scale-[0.98] transition-all hover:bg-surface-container-low shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                healing
              </span>
              <span>
                {state.sosActive
                  ? "Emergency Skin SOS Active · View Flush Protocol"
                  : "Emergency Skin SOS & Flush Protocol"}
              </span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
