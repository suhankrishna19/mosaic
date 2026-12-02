import {
  HAIR_REMOVAL_OPTIONS,
  PRODUCTS,
  SENSITIVITY_OPTIONS,
} from "../data/safestartData";
import {
  CoachStructuredReply,
  ProductId,
  SafeStartState,
} from "../types/safestart";

export interface CompatibilityReport {
  matchPercent: number;
  weeklyTarget: number;
  synergyTitle: string;
  synergyBody: string;
  mismatchTitle: string | null;
  mismatchBody: string | null;
  rampTitle: string;
  rampBody: string;
  conflictTitle: string | null;
  conflictBody: string | null;
  hasLockout: boolean;
  lockoutReason: string;
  barrierScore: string;
  barrierSubtitle: string;
  stage1Percent: number;
  stage1DaysLogged: number;
  stageLabel: string;
}

export function isProductPausedToday(
  productId: ProductId,
  state: SafeStartState
): boolean {
  const isAcid =
    productId === "salicylic-wash" || productId === "aha-rollon";
  if (!isAcid) return false;

  if (state.sosActive || state.groomingGuard.sun || state.groomingGuard.cream) {
    return true;
  }
  if (state.groomingGuard.shave && productId === "aha-rollon") {
    return true;
  }
  return false;
}

export function computeCompatibility(state: SafeStartState): CompatibilityReport {
  const sensitivityMeta =
    SENSITIVITY_OPTIONS.find((s) => s.id === state.sensitivity) ??
    SENSITIVITY_OPTIONS[1];

  const hasSalicylic = state.selectedProducts.includes("salicylic-wash");
  const hasRollOn = state.selectedProducts.includes("aha-rollon");
  const hasLotion = state.selectedProducts.includes("niacinamide-lotion");
  const hasSunscreen = state.selectedProducts.includes("sunscreen");

  const wantsOdour = state.concerns.includes("underarm-odour");
  const wantsAcneOrKp =
    state.concerns.includes("body-acne") ||
    state.concerns.includes("strawberry-skin");
  const isDrySkin =
    state.sensitivity === "dry" || state.sensitivity === "very-sensitive";

  // Concern mismatch detection (addresses Aarthi's Reel bundle confusion)
  let mismatchTitle: string | null = null;
  let mismatchBody: string | null = null;
  if (hasSalicylic && wantsOdour && !wantsAcneOrKp) {
    mismatchTitle = "Concern Mismatch: Salicylic Wash ≠ Body Odour";
    mismatchBody =
      "1% Salicylic Acid Body Wash is formulated for body acne and strawberry skin—not body odour. Rely on the 4% AHA BHA Underarm Roll-On for odour control, and skip the acid wash unless you also want bump exfoliation.";
  }

  // Dynamic compatibility score
  let score = 74;
  if (hasLotion) score += 8;
  if (hasSunscreen) score += 5;
  if (hasSalicylic && state.concerns.includes("body-acne")) score += 5;
  if (hasSalicylic && state.concerns.includes("strawberry-skin")) score += 4;
  if (hasRollOn && wantsOdour) score += 5;
  if (mismatchTitle) score -= 18;
  if (hasSalicylic && isDrySkin && !hasLotion) score -= 10;
  score = Math.max(54, Math.min(98, score));

  // Synergy verdict
  let synergyTitle = "Great Match: Salicylic Acid Wash + Niacinamide Lotion";
  let synergyBody =
    "Targets body acne & strawberry skin while replenishing your moisture barrier with lipid-restoring niacinamide.";

  if (state.selectedProducts.length === 0) {
    synergyTitle = "Select at least one Be Bodywise product";
    synergyBody =
      "Choose the products or bundle you own above to generate your personalized ramp-up cadence and safety checks.";
  } else if (hasSalicylic && isDrySkin && !hasLotion) {
    synergyTitle = "Dry-Skin Barrier Caution: Pair BHA With Moisturizer";
    synergyBody =
      "Daily 1% Salicylic Acid can strip already dry skin and trigger redness. Keep washes to 2x/week (<60s contact) and seal immediately with 10% Niacinamide Body Lotion.";
  } else if (hasSalicylic && hasSunscreen && !hasLotion) {
    synergyTitle = "Solid Summer Pair: Actives + Daily SPF50+ Shield";
    synergyBody =
      "Ultra Light Sunscreen SPF50+ protects exfoliated skin from UV sensitivity. Adding 10% Niacinamide Body Lotion post-shower further prevents tightness.";
  } else if (!hasSalicylic && hasRollOn && hasLotion) {
    synergyTitle = "Targeted Match: 4% AHA BHA Roll-On + Niacinamide Lotion";
    synergyBody =
      "Controls underarm odour and pigmentation while niacinamide keeps surrounding skin calm and hydrated.";
  } else if (hasSalicylic && hasLotion && hasSunscreen) {
    synergyTitle = "Complete Guard: Exfoliate + Seal Barrier + SPF50+";
    synergyBody =
      "Balanced routine covering pore clearing, post-shower barrier sealing, and non-exfoliating daytime UV protection.";
  }

  // Ramp-up verdict
  const hasTightOrIrritatedLog = state.logs.some(
    (l) => l.reaction === "tight" || l.reaction === "irritated"
  );
  const baseTarget = sensitivityMeta.weeklyTarget;
  const weeklyTarget = hasTightOrIrritatedLog
    ? Math.max(2, baseTarget)
    : baseTarget;

  const rampTitle = `SafeStart Cadence: ${weeklyTarget}x / Week (Not Daily)`;
  const rampBody = isDrySkin
    ? "Dry or sensitive skin reacts harshly to daily BHA. Start at 2x/week with short 60s contact, then step up only after 3 consecutive Comfortable logs."
    : state.sensitivity === "oily"
      ? "Resilient oily skin handles 4x/week spacing well while keeping rest days to avoid early-week harshness."
      : "Weeks 1–2 can feel harsh if used daily. Easing in at 3x/week prevents irritation before the Week 2–3 smoothing window.";

  // Grooming conflict verdict
  let conflictTitle: string | null = null;
  let conflictBody: string | null = null;
  const hasAnyAcid = hasSalicylic || hasRollOn;

  if (hasAnyAcid && state.hairRemoval === "cream") {
    conflictTitle = "48h Safety Guard: Depilatory Cream + AHA/BHA Acids";
    conflictBody =
      "Hair removal creams are highly alkaline and temporarily thin the skin barrier. NEVER apply 4% AHA BHA Roll-On or 1% Salicylic Wash within 48 hours of depilatory creams—this prevents painful 2–3 day chemical rashes.";
  } else if (hasAnyAcid && state.hairRemoval === "waxing") {
    conflictTitle = "48h Buffer Applied: Waxing + Exfoliating Acids";
    conflictBody =
      "Waxing strips surface skin cells and opens follicles. Pause both AHA/BHA products for 48 hours post-waxing; stick to Niacinamide Lotion and Sunscreen.";
  } else if (hasRollOn && state.hairRemoval === "shaving") {
    conflictTitle = "24h Caution: Shaving + Leave-On Underarm Acids";
    conflictBody =
      "Shaving creates micro-nicks. Wait at least 24 hours before applying 4% AHA BHA Underarm Roll-On to avoid stinging.";
  }

  // Live Today lockout state
  const hasLockout =
    state.sosActive ||
    state.groomingGuard.cream ||
    state.groomingGuard.sun ||
    state.groomingGuard.shave;

  let lockoutReason = "No active conflicts reported.";
  if (state.sosActive) {
    lockoutReason =
      "Emergency Skin SOS Barrier-Only Reset is active. Both exfoliating acids are paused while skin calms.";
  } else if (state.groomingGuard.cream && state.groomingGuard.sun) {
    lockoutReason =
      "Hair removal cream & sunburn/redness active. Both 1% Salicylic Wash and 4% AHA BHA Roll-On are paused for 48 hours.";
  } else if (state.groomingGuard.cream) {
    lockoutReason =
      "Depilatory hair removal cream temporarily weakens the barrier. Both 1% Salicylic Wash and 4% AHA BHA Roll-On are locked for 48 hours to prevent painful rashes.";
  } else if (state.groomingGuard.sun) {
    lockoutReason =
      "Sunburn or redness weakens the lipid barrier. Pause acids today and stick to 10% Niacinamide Lotion & SPF50+ Sunscreen.";
  } else if (state.groomingGuard.shave) {
    lockoutReason =
      "Recent shaving/waxing logged. Leave-on 4% AHA BHA Roll-On is paused for 24 hours to prevent razor-burn stinging.";
  }

  // Dynamic Barrier Confidence & Milestone Progress
  const recentLogs = state.logs.slice(0, 9);
  const comfortableCount = recentLogs.filter(
    (l) => l.reaction === "comfortable"
  ).length;
  const irritatedCount = recentLogs.filter(
    (l) => l.reaction === "irritated" || l.reaction === "tight"
  ).length;

  let numericBarrier = 9.0;
  if (state.sosActive || state.groomingGuard.sun || state.groomingGuard.cream) {
    numericBarrier = 7.4;
  } else {
    numericBarrier = Math.min(
      9.8,
      Math.max(7.2, 8.6 + comfortableCount * 0.15 - irritatedCount * 0.45)
    );
  }

  const barrierScore =
    numericBarrier >= 8.5
      ? `Calm & Resilient (${numericBarrier.toFixed(1)} / 10)`
      : numericBarrier >= 7.5
        ? `Protected Recovery (${numericBarrier.toFixed(1)} / 10)`
        : `Gentle Rest Active (${numericBarrier.toFixed(1)} / 10)`;

  const barrierSubtitle =
    state.sosActive || state.groomingGuard.sun || state.groomingGuard.cream
      ? "Protective lockout active. Safe to use Niacinamide Lotion & SPF50+."
      : irritatedCount > 0
        ? "Recent tightness logged; SafeStart inserted recovery spacing."
        : "Consistent comfort logged with zero redness or flaking.";

  const effectiveDay = state.demoDay ?? state.cycleDay;
  const stage1DaysLogged = Math.min(10, Math.max(effectiveDay, state.logs.length));
  const stage1Percent =
    effectiveDay >= 14
      ? 100
      : Math.min(100, Math.round((effectiveDay / 14) * 100));

  const stageLabel =
    effectiveDay >= 29
      ? "Month 2+: Maintenance Rhythm"
      : effectiveDay >= 11
        ? "Week 2–3: Visible Smoothing"
        : "Week 1: Barrier Adaptation";

  return {
    matchPercent: score,
    weeklyTarget,
    synergyTitle,
    synergyBody,
    mismatchTitle,
    mismatchBody,
    rampTitle,
    rampBody,
    conflictTitle,
    conflictBody,
    hasLockout,
    lockoutReason,
    barrierScore,
    barrierSubtitle,
    stage1Percent,
    stage1DaysLogged,
    stageLabel,
  };
}

export function formatSelectedProductNames(productIds: ProductId[]): string[] {
  return productIds
    .map((id) => PRODUCTS.find((p) => p.id === id)?.name)
    .filter((n): n is string => Boolean(n));
}

export function getHairRemovalLabel(id: SafeStartState["hairRemoval"]): string {
  return (
    HAIR_REMOVAL_OPTIONS.find((h) => h.id === id)?.label ??
    "Hair Removal Cream (Depilatory)"
  );
}

/**
 * Deterministic private-memory fallback coach so the AI Coach ALWAYS responds
 * intelligently using the browser's exact localStorage logs even if the Gemini
 * backend is rate-limited or deployed on a static host.
 */
export function generateLocalCoachFallback(
  question: string,
  state: SafeStartState,
  compatibility: CompatibilityReport
): CoachStructuredReply {
  const q = question.toLowerCase();
  const effectiveDay = state.demoDay ?? state.cycleDay;
  const tightLog = state.logs.find(
    (l) => l.reaction === "tight" || l.reaction === "irritated"
  );
  const hairLog = state.logs.find((l) =>
    l.tags.some((t) => t.toLowerCase().includes("hair removal"))
  );

  // 1. Hair removal / 48h pause question or active cream lockout
  if (
    q.includes("hair removal") ||
    q.includes("wax") ||
    q.includes("48") ||
    q.includes("pause") ||
    q.includes("rash") ||
    (state.groomingGuard.cream && (q.includes("today") || q.includes("safe") || q.includes("roll")))
  ) {
    return {
      badgeLabel: "48h Safety Buffer",
      badgeTone: "lockout",
      calloutTitle: "Pause both acids for a full 48 hours",
      calloutBody:
        "Keep 1% Salicylic Acid Body Wash and 4% AHA BHA Underarm Roll-On paused after depilatory hair removal cream to prevent painful chemical rashes.",
      summary: `${
        hairLog
          ? `Your private log (${hairLog.dateLabel}) recorded a hair-removal cream event. `
          : ""
      }Depilatory creams are highly alkaline and temporarily strip your barrier. Applying AHA or BHA acids too soon causes stinging and redness that can last 2–3 days.`,
      actionSteps: [
        "Cleanse gently with plain lukewarm water only—skip acid washes on treated zones.",
        "Apply 10% Niacinamide Body Lotion to soothe and rebuild your skin barrier.",
        "Ultra Light Sunscreen SPF50+ remains 100% safe for daytime UV protection.",
      ],
      nextStepTip:
        "If severe rash or blistering persists beyond 48 hours, stop all actives and consult a dermatologist.",
      referenceTag: `Based on ${state.logs.length} private device logs`,
    };
  }

  // 2. Dryness / tightness / Day 9 question
  if (
    q.includes("tight") ||
    q.includes("dry") ||
    q.includes("day 9") ||
    q.includes("harsh") ||
    q.includes("red") ||
    q.includes("recovery")
  ) {
    return {
      badgeLabel: "Adaptive Cadence",
      badgeTone: "caution",
      calloutTitle: tightLog
        ? `Triggered by your ${tightLog.dateLabel} log`
        : "Avoid jumping to daily BHA",
      calloutBody: tightLog
        ? `You logged "${tightLog.reaction}" (${tightLog.note || tightLog.routineSummary}), so SafeStart automatically inserted a 48h recovery day and held your target at ${compatibility.weeklyTarget}x/week.`
        : `For ${state.sensitivity} skin, daily 1% Salicylic Acid strips surface lipids. Staying at ${compatibility.weeklyTarget}x/week protects your barrier.`,
      summary:
        "Using 1% Salicylic Acid back-to-back—especially without moisturizing immediately after—dehydrates your outer barrier and causes early tightness or redness. Giving your skin 48 hours to recover restores hydration without losing acne or strawberry-skin progress.",
      actionSteps: [
        `Hold your Salicylic Acid Body Wash at ${compatibility.weeklyTarget}x/week with a short 60-second contact time.`,
        "Always seal damp skin with 10% Niacinamide Body Lotion within 3 minutes after showering.",
        "Only step up cadence after logging 3 consecutive 'Comfortable' active showers.",
      ],
      nextStepTip:
        "Your barrier rebounds quickly—consistency at 2–4x/week beats daily overuse.",
      referenceTag: `Based on ${state.logs.length} private device logs`,
    };
  }

  // 3. Body odour vs Salicylic Wash concern mismatch
  if (q.includes("odour") || q.includes("odor") || q.includes("smell") || q.includes("sweat")) {
    return {
      badgeLabel: "SKU Role Check",
      badgeTone: "caution",
      calloutTitle: "Salicylic Body Wash targets bumps, not body odour",
      calloutBody:
        "Use the 4% AHA BHA Underarm Roll-On for odour control—not the 1% Salicylic Acid Body Wash.",
      summary:
        "Many bundle buyers assume the 1% Salicylic Acid Body Wash treats body odour, but it is formulated specifically for body acne, clogged pores, and strawberry skin. The 4% AHA BHA Roll-On targets odour-causing underarm bacteria and dark patches.",
      actionSteps: [
        "Apply 4% AHA BHA Roll-On only on completely dry, intact underarms (never within 48h of hair removal cream).",
        "Keep 1% Salicylic Wash focused on back, chest, or bumpy arm/leg zones.",
        "On humid days, let the roll-on dry for 60 seconds before dressing for best longevity.",
      ],
      nextStepTip:
        "You can adjust your primary concern anytime in the 30-Sec Fit Check tab.",
      referenceTag: "Be Bodywise SKU Guide",
    };
  }

  // 4. Progress / "still working" / Month 2+ visibility question
  return {
    badgeLabel: `Day ${effectiveDay} Milestone`,
    badgeTone: "verified",
    summary: `You're on Day ${effectiveDay} with ${state.logs.length} private logs saved locally on your device (${compatibility.barrierScore}). Active body care works steadily—initial calming shows by Week 2, and holding a ${compatibility.weeklyTarget}x/week maintenance rhythm keeps pores clear long-term without feeling like "just another body wash."`,
    timelineCard: {
      title: "SafeStart Active Horizon",
      phaseLabel: compatibility.stageLabel,
      progressPercent: compatibility.stage1Percent,
      leftLabel: "Weeks 1–2",
      leftValue: "Barrier Adaptation",
      rightLabel: "Week 3 & Month 2+",
      rightValue: "Steady Maintenance",
    },
    actionSteps: [
      `Stick to your ${compatibility.weeklyTarget}x/week active wash target rather than forcing daily use.`,
      "Log a 10-second check-in after showers so SafeStart tracks comfort trends and alerts you if dryness creeps back.",
      "Keep sealing with 10% Niacinamide Body Lotion and Ultra Light Sunscreen SPF50+ on exposed areas.",
    ],
    nextStepTip:
      "Every log stays strictly private on this browser—never shared across users.",
    referenceTag: `Based on ${state.logs.length} private device logs`,
  };
}
