import {
  BUNDLE_PRESETS,
  CONCERN_OPTIONS,
  HAIR_REMOVAL_OPTIONS,
  PRODUCTS,
  SENSITIVITY_OPTIONS,
} from "../data/safestartData";
import {
  ConcernId,
  HairRemovalId,
  ProductId,
  SafeStartState,
  SensitivityId,
} from "../types/safestart";
import { CompatibilityReport } from "../utils/compatibility";
import { SafeImage } from "./SafeImage";

interface FitCheckViewProps {
  state: SafeStartState;
  compatibility: CompatibilityReport;
  onSelectPreset: (presetId: string, products: ProductId[]) => void;
  onToggleProduct: (productId: ProductId) => void;
  onToggleConcern: (concernId: ConcernId) => void;
  onSelectSensitivity: (sensitivity: SensitivityId) => void;
  onSelectHairRemoval: (method: HairRemovalId) => void;
  onBuildPlan: () => void;
}

export function FitCheckView({
  state,
  compatibility,
  onSelectPreset,
  onToggleProduct,
  onToggleConcern,
  onSelectSensitivity,
  onSelectHairRemoval,
  onBuildPlan,
}: FitCheckViewProps) {
  const completeness = Math.min(
    100,
    25 +
      (state.selectedProducts.length > 0 ? 25 : 0) +
      (state.concerns.length > 0 ? 25 : 0) +
      25
  );

  return (
    <div className="flex flex-col w-full pb-8 space-y-6">
      {/* Header Intro Section */}
      <section className="flex flex-col items-start pt-1 space-y-2 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-label-sm font-label-sm text-secondary">
          <span className="material-symbols-outlined text-[15px]">
            checklist
          </span>
          <span className="tracking-wide uppercase">
            Active Onboarding · 30-Sec Fit Check
          </span>
        </div>
        <h1 className="font-headline-lg-mobile sm:text-headline-lg text-primary tracking-tight text-balance">
          Find your safe active rhythm.
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
          Body actives work wonders when paired properly with your skin barrier and grooming habits. Let’s dial in your personal tolerance.
        </p>
        <div className="w-full bg-surface-container-high rounded-full h-1.5 mt-1 overflow-hidden">
          <div
            className="bg-primary h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${completeness}%` }}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: 4 Interactive Calibration Sections */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section A: Select Your Be Bodywise Products */}
          <section className="flex flex-col space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary text-[11px] font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <h2 className="font-label-lg text-label-lg text-primary uppercase tracking-wider">
                  Select Your Products
                </h2>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium tabular-nums">
                {state.selectedProducts.length} of {PRODUCTS.length} active
              </span>
            </div>

            {/* Quick Bundle Presets */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {BUNDLE_PRESETS.map((preset) => {
                const isSelected = state.activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id, preset.products)}
                    className={`shrink-0 min-h-[40px] px-3.5 py-2 rounded-full text-label-sm font-label-sm shadow-sm flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? "bg-primary-fixed text-on-primary-fixed font-semibold"
                        : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low"
                    }`}
                  >
                    {preset.featured && (
                      <span className="material-symbols-outlined text-[14px]">
                        auto_awesome
                      </span>
                    )}
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Product Selection Cards */}
            <div className="space-y-2.5">
              {PRODUCTS.map((product) => {
                const checked = state.selectedProducts.includes(product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => onToggleProduct(product.id)}
                    className={`group relative w-full text-left flex items-start gap-3.5 p-3.5 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-all cursor-pointer select-none border ${
                      checked
                        ? "border-primary/25 ring-1 ring-primary/10"
                        : "border-transparent opacity-85"
                    }`}
                  >
                    <div className="relative w-14 h-14 rounded-xl bg-white p-1 border border-outline-variant/30 overflow-hidden shrink-0 flex items-center justify-center">
                      <SafeImage
                        src={product.fitImage}
                        alt={product.name}
                        className="w-full h-full object-contain"
                        fallbackIcon="water_drop"
                      />
                    </div>
                    <div className="flex-1 min-w-0 pr-8">
                      <div className="flex items-center gap-2">
                        <span className="font-label-lg text-label-lg text-primary font-semibold line-clamp-2 leading-snug">
                          {product.name}
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        {product.fitSubtitle}
                      </p>
                      <div
                        className={`inline-flex items-center gap-1 mt-1.5 text-[11px] font-label-sm font-medium ${
                          product.fitBadgeTone === "secondary"
                            ? "text-secondary"
                            : "text-on-tertiary-fixed-variant"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[13px]">
                          {product.fitBadgeIcon}
                        </span>
                        <span>{product.fitBadge}</span>
                      </div>
                    </div>
                    <div className="absolute top-3.5 right-3.5">
                      <div
                        className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                          checked
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container text-transparent border border-outline-variant"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          check
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section B: Primary Skin Concern */}
          <section className="flex flex-col space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary text-[11px] font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h2 className="font-label-lg text-label-lg text-primary uppercase tracking-wider">
                Primary Skin Concern
              </h2>
              <span className="text-label-sm text-outline font-normal">
                (Multi-select)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {CONCERN_OPTIONS.map((concern) => {
                const selected = state.concerns.includes(concern.id);
                return (
                  <button
                    key={concern.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onToggleConcern(concern.id)}
                    className={`p-3.5 rounded-xl shadow-sm flex flex-col items-start gap-1.5 text-left active:scale-[0.98] transition-all cursor-pointer min-h-[88px] ${
                      selected
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          selected ? "text-primary-fixed" : "text-secondary"
                        }`}
                      >
                        {concern.icon}
                      </span>
                      {selected ? (
                        <span className="material-symbols-outlined text-[17px] text-primary-fixed">
                          check_circle
                        </span>
                      ) : (
                        <span className="w-4 h-4 rounded-full bg-surface-container border border-outline-variant/50" />
                      )}
                    </div>
                    <span className="font-label-md text-label-md font-semibold">
                      {concern.label}
                    </span>
                    <span
                      className={`font-body-sm text-[11px] leading-tight ${
                        selected ? "opacity-85" : "text-on-surface-variant"
                      }`}
                    >
                      {concern.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section C: Body Skin Sensitivity & Barrier */}
          <section className="flex flex-col space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary text-[11px] font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <h2 className="font-label-lg text-label-lg text-primary uppercase tracking-wider">
                Body Sensitivity &amp; Barrier
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SENSITIVITY_OPTIONS.map((option) => {
                const selected = state.sensitivity === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectSensitivity(option.id)}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl text-label-md font-label-md text-left flex items-center justify-between shadow-sm transition-colors cursor-pointer ${
                      selected
                        ? "bg-surface-container-high text-primary font-semibold ring-1 ring-primary/20"
                        : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
                    }`}
                  >
                    <span className="truncate pr-2">{option.label}</span>
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        selected
                          ? "text-primary material-symbols-filled"
                          : "text-outline"
                      }`}
                    >
                      {selected ? "check_circle" : "radio_button_unchecked"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section D: Usual Hair Removal Method */}
          <section className="flex flex-col space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary text-[11px] font-bold flex items-center justify-center shrink-0">
                  4
                </span>
                <h2 className="font-label-lg text-label-lg text-primary uppercase tracking-wider">
                  Hair Removal Routine
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary">
                <span className="material-symbols-outlined text-[13px]">
                  info
                </span>
                <span>Crucial Buffer</span>
              </span>
            </div>

            <div className="space-y-2.5">
              {/* Hair Removal Cream Featured Card */}
              <button
                type="button"
                aria-pressed={state.hairRemoval === "cream"}
                onClick={() => onSelectHairRemoval("cream")}
                className={`w-full text-left p-3.5 rounded-xl shadow-sm flex flex-col gap-2 transition-all cursor-pointer ${
                  state.hairRemoval === "cream"
                    ? "bg-surface-container-low ring-1 ring-secondary/35"
                    : "bg-surface-container-lowest hover:bg-surface-container-low"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">
                        spa
                      </span>
                    </span>
                    <span className="font-label-md text-label-md text-primary font-bold">
                      Hair Removal Cream (Depilatory)
                    </span>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[19px] shrink-0 ${
                      state.hairRemoval === "cream"
                        ? "text-secondary material-symbols-filled"
                        : "text-outline"
                    }`}
                  >
                    {state.hairRemoval === "cream"
                      ? "radio_button_checked"
                      : "radio_button_unchecked"}
                  </span>
                </div>
                <div className="flex items-start gap-1.5 p-2.5 rounded-lg bg-surface-container-high/60 text-on-surface-variant font-body-sm text-[12px] leading-snug">
                  <span className="material-symbols-outlined text-[15px] text-secondary shrink-0 mt-0.5">
                    timer
                  </span>
                  <span>
                    <strong className="text-on-surface">
                      Automatic 48-Hour Buffer:
                    </strong>{" "}
                    Chemical depilatories thin surface keratin. Acids must pause to prevent micro-burns.
                  </span>
                </div>
              </button>

              {/* Other 3 Options */}
              <div className="grid grid-cols-3 gap-2">
                {HAIR_REMOVAL_OPTIONS.filter((o) => o.id !== "cream").map(
                  (opt) => {
                    const selected = state.hairRemoval === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelectHairRemoval(opt.id)}
                        className={`min-h-[44px] py-2.5 px-2.5 rounded-xl text-label-sm font-label-sm text-center shadow-sm transition-colors cursor-pointer ${
                          selected
                            ? "bg-primary text-on-primary font-semibold"
                            : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
                        }`}
                      >
                        {opt.shortLabel}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Live Compatibility Verdict Card */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <section className="flex flex-col p-5 rounded-2xl bg-surface-container-lowest shadow-md space-y-4 border border-outline-variant/15">
            <div className="flex items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-[18px] text-secondary shrink-0">
                  verified
                </span>
                <span className="font-label-sm text-label-sm font-bold tracking-wider text-primary uppercase truncate">
                  Personalized Compatibility Verdict
                </span>
              </div>
              <span className="text-[11px] font-label-sm font-semibold text-primary shrink-0 tabular-nums">
                {compatibility.matchPercent}% Match
              </span>
            </div>

            <div className="space-y-3">
              {/* Green Synergy Card */}
              {/* Concern Mismatch Alert (e.g., Salicylic Wash bought for Body Odour) */}
              {compatibility.mismatchTitle && (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-error-container text-on-error-container shadow-sm border border-error/20">
                  <span className="material-symbols-outlined material-symbols-filled text-[20px] text-error mt-0.5 shrink-0">
                    report
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-md text-label-md font-bold leading-tight">
                      {compatibility.mismatchTitle}
                    </span>
                    <span className="font-body-sm text-body-sm mt-1 leading-relaxed opacity-95">
                      {compatibility.mismatchBody}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed shadow-sm">
                <span className="material-symbols-outlined material-symbols-filled text-[20px] text-on-tertiary-fixed mt-0.5 shrink-0">
                  check_circle
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-md text-label-md font-bold leading-tight">
                    {compatibility.synergyTitle}
                  </span>
                  <span className="font-body-sm text-body-sm mt-0.5 opacity-90">
                    {compatibility.synergyBody}
                  </span>
                </div>
              </div>

              {/* Ramp-up Titration Card */}
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-high text-primary shadow-sm">
                <span className="material-symbols-outlined material-symbols-filled text-[20px] text-secondary mt-0.5 shrink-0">
                  speed
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-md text-label-md font-bold leading-tight">
                    {compatibility.rampTitle}
                  </span>
                  <span className="font-body-sm text-body-sm mt-0.5 text-on-surface-variant">
                    {compatibility.rampBody}
                  </span>
                </div>
              </div>

              {/* Safety Conflict Alert */}
              {compatibility.conflictTitle ? (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed shadow-sm">
                  <span className="material-symbols-outlined material-symbols-filled text-[20px] text-secondary mt-0.5 shrink-0">
                    warning
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-md text-label-md font-bold text-on-secondary-fixed leading-tight">
                      {compatibility.conflictTitle}
                    </span>
                    <span className="font-body-sm text-body-sm mt-1 text-on-secondary-fixed-variant leading-relaxed">
                      {compatibility.conflictBody}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low text-on-surface shadow-sm">
                  <span className="material-symbols-outlined text-[20px] text-on-tertiary-fixed-variant mt-0.5 shrink-0">
                    shield
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-md text-label-md font-bold leading-tight">
                      Zero Grooming Conflicts Detected
                    </span>
                    <span className="font-body-sm text-body-sm mt-0.5 text-on-surface-variant">
                      Your hair removal method leaves your barrier undisturbed. Remember to log any sudden grooming or sun exposure before showering.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Call to Action */}
            <div className="pt-2 flex flex-col space-y-2.5">
              <button
                type="button"
                onClick={onBuildPlan}
                className="w-full min-h-[48px] rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                <span>Build My SafeStart Plan</span>
                <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>
              <div className="flex items-center justify-center gap-1.5 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-[14px] text-outline">
                  lock
                </span>
                <span className="font-label-sm text-[11px] font-normal">
                  No sign-up required. Your routine settings stay on this browser.
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
