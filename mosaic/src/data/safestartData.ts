import {
  CoachMessage,
  ConcernId,
  HairRemovalId,
  ProductId,
  ReactionId,
  SafeStartState,
  SensitivityId,
  ShowerLogEntry,
} from "../types/safestart";

export const BODYWISE_LOGO_URL =
  "https://lh3.googleusercontent.com/aida/ALJJyrB9YGPovSKomVbM6TAkY5jJ2zUai4QRC2Jzr7edy-KfL136rBjbmZWGK_nxiP3j2Eluts5arhblHjnZjBOiaq4u4rA39zhL0BjwBRn1wL-7r16LUlcx9rdXDPse6jE-38xkMCXcal3uIn1OUjcNGItCA0_TwaDGN0QASVAQrLeX67uvkO2JGd-dWK1tdWfbusAPE4-Org7iqSR-CXuRvLwlW8KRQKBuX3tT4rUx3NJZFrWjmweAzmawrsmC";

export const SKIN_PROOF_IMAGE_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCmOeePS1RFSJrPNfttjrioYyfyr4p0P6zQi3QGwqNebu5vs8FfWCVqSAKx2FRnXy6woidASlvNy062UvAWnOb9TV_MuY-ocOHHnSPTxxqOHUWBJYXoR9bx5Nj0Q98ssVwmocEuVa8Tvpj1glqnY-Yk_rpF9vZGhsqSm5UHpWEIGNlFDnbH4ydo4VbW0CY0ShZmfIuUei5oFEfQHKi3ch2-McdexHFUQXPj5qF0IEvt";

export interface ProductMeta {
  id: ProductId;
  name: string;
  shortName: string;
  fitSubtitle: string;
  fitBadge: string;
  fitBadgeIcon: string;
  fitBadgeTone: "tertiary" | "secondary";
  fitImage: string;
  todayImage: string;
  stepTiming: string;
  stepTimingIcon: string;
  instructions: string;
  logSubtitle: string;
  isExfoliatingAcid: boolean;
}

export const PRODUCTS: ProductMeta[] = [
  {
    id: "salicylic-wash",
    name: "1% Salicylic Acid Body Wash",
    shortName: "Salicylic Wash",
    fitSubtitle: "Active: 1% BHA for body acne, clogged pores & strawberry skin",
    fitBadge: "Gentle Wash-off BHA",
    fitBadgeIcon: "format_image_left",
    fitBadgeTone: "tertiary",
    fitImage: "/images/salicylic-wash.webp",
    todayImage: "/images/salicylic-wash.webp",
    stepTiming: "Shower · 60 sec contact",
    stepTimingIcon: "shower",
    instructions:
      "Lather onto damp skin focusing on chest, back, arms, and thighs. Leave on for 45–60 seconds before gentle rinse. Pause for 48 hours after hair removal cream or waxing.",
    logSubtitle: "Chest, back & arms rinse (60s)",
    isExfoliatingAcid: true,
  },
  {
    id: "aha-rollon",
    name: "4% AHA BHA Underarm Roll-On",
    shortName: "AHA BHA Roll-On",
    fitSubtitle: "Active: Lactic, Mandelic & Salicylic Acid for odour & dark patches",
    fitBadge: "High Potency Leave-on",
    fitBadgeIcon: "priority_high",
    fitBadgeTone: "secondary",
    fitImage: "/images/aha-bha-rollon.jpg",
    todayImage: "/images/aha-bha-rollon.jpg",
    stepTiming: "Post-Shower · Underarms",
    stepTimingIcon: "schedule",
    instructions:
      "Swipe one thin pass onto completely dry, intact underarm skin. Never apply within 48 hours of depilatory hair removal cream or waxing.",
    logSubtitle: "Underarm dry-skin swipe",
    isExfoliatingAcid: true,
  },
  {
    id: "niacinamide-lotion",
    name: "10% Niacinamide Body Lotion",
    shortName: "Niacinamide Lotion",
    fitSubtitle: "Barrier-repair moisturizer that seals hydration after BHA cleansing",
    fitBadge: "Barrier Restorative",
    fitBadgeIcon: "verified",
    fitBadgeTone: "tertiary",
    fitImage: "/images/niacinamide-lotion.jpg",
    todayImage: "/images/niacinamide-lotion.jpg",
    stepTiming: "Post-Shower · Within 3 mins",
    stepTimingIcon: "schedule",
    instructions:
      "Apply generously within 3 minutes post-shower over damp skin to lock in hydration and prevent BHA dryness or tightness. Safe every day, including recovery days.",
    logSubtitle: "Post-shower damp skin seal",
    isExfoliatingAcid: false,
  },
  {
    id: "sunscreen",
    name: "Ultra Light Sunscreen SPF50+",
    shortName: "SPF50+ Sunscreen",
    fitSubtitle: "Acne-friendly aquagel broad-spectrum UV shield, zero white cast",
    fitBadge: "Daily UV Shield",
    fitBadgeIcon: "wb_sunny",
    fitBadgeTone: "tertiary",
    fitImage: "/images/sunscreen.jpg",
    todayImage: "/images/sunscreen.jpg",
    stepTiming: "Morning · Exposed skin",
    stepTimingIcon: "wb_sunny",
    instructions:
      "Apply generously 15 minutes before sun exposure on neck, shoulders, and exposed arms—especially important while using exfoliating BHA/AHA actives. Safe on recovery days.",
    logSubtitle: "Morning broad-spectrum SPF50+",
    isExfoliatingAcid: false,
  },
];

export interface BundlePreset {
  id: string;
  label: string;
  products: ProductId[];
  featured?: boolean;
}

export const BUNDLE_PRESETS: BundlePreset[] = [
  {
    id: "summer-trio",
    label: "Summer Essentials Trio",
    products: ["salicylic-wash", "aha-rollon", "sunscreen"],
    featured: true,
  },
  {
    id: "body-acne",
    label: "Body Acne Pack",
    products: ["salicylic-wash", "niacinamide-lotion"],
  },
  {
    id: "complete-guard",
    label: "Complete 4-Step Routine",
    products: ["salicylic-wash", "aha-rollon", "niacinamide-lotion", "sunscreen"],
  },
];

export interface ConcernOption {
  id: ConcernId;
  label: string;
  subtitle: string;
  icon: string;
}

export const CONCERN_OPTIONS: ConcernOption[] = [
  {
    id: "body-acne",
    label: "Body Acne",
    subtitle: "Back, chest & shoulders",
    icon: "healing",
  },
  {
    id: "strawberry-skin",
    label: "Strawberry Skin (KP)",
    subtitle: "Keratosis pilaris bumps",
    icon: "grain",
  },
  {
    id: "underarm-odour",
    label: "Underarm Odour",
    subtitle: "Odour & dark patches",
    icon: "hdr_strong",
  },
  {
    id: "rough-dryness",
    label: "Rough Dryness",
    subtitle: "Dehydration & flaking",
    icon: "water_drop",
  },
];

export interface SensitivityOption {
  id: SensitivityId;
  label: string;
  weeklyTarget: number;
}

export const SENSITIVITY_OPTIONS: SensitivityOption[] = [
  { id: "oily", label: "Oily / Resilient", weeklyTarget: 4 },
  { id: "normal", label: "Normal / Combo", weeklyTarget: 3 },
  { id: "dry", label: "Dry / Flushed", weeklyTarget: 2 },
  { id: "very-sensitive", label: "Very Dry / Sensitive", weeklyTarget: 2 },
];

export interface HairRemovalOption {
  id: HairRemovalId;
  label: string;
  shortLabel: string;
}

export const HAIR_REMOVAL_OPTIONS: HairRemovalOption[] = [
  {
    id: "cream",
    label: "Hair Removal Cream (Depilatory)",
    shortLabel: "Hair Removal Cream",
  },
  { id: "shaving", label: "Shaving", shortLabel: "Shaving" },
  { id: "waxing", label: "Waxing / Epilator", shortLabel: "Waxing / Epilator" },
  { id: "none", label: "None / Trim", shortLabel: "None / Trim" },
];

export interface ReactionOption {
  id: ReactionId;
  label: string;
  subtitle: string;
  icon: string;
}

export const REACTION_OPTIONS: ReactionOption[] = [
  {
    id: "comfortable",
    label: "Comfortable",
    subtitle: "Calm & supple",
    icon: "sentiment_satisfied",
  },
  {
    id: "tingle",
    label: "Mild Tingle",
    subtitle: "Faded in <2 min",
    icon: "sentiment_neutral",
  },
  {
    id: "tight",
    label: "Tight / Dry",
    subtitle: "Needs barrier rest",
    icon: "water_drop",
  },
  {
    id: "irritated",
    label: "Red / Irritated",
    subtitle: "Sting or redness",
    icon: "local_fire_department",
  },
];

// Anonymous fictional 14-day journey for reviewers (zero real PII)
export const DEMO_14DAY_LOGS: ShowerLogEntry[] = [
  {
    id: "demo-day-14",
    dateLabel: "Day 14 · Today, 8:15 AM",
    timestamp: Date.now() - 3600000,
    reaction: "comfortable",
    routineSummary: "Salicylic Wash + Niacinamide Lotion + SPF50+ Sunscreen",
    productsUsed: ["salicylic-wash", "niacinamide-lotion", "sunscreen"],
    tags: ["Week 2 Milestone", "Smoother texture"],
    note: "Back & shoulder bumps visibly calmer — feeling confident in sleeveless tops.",
  },
  {
    id: "demo-day-12",
    dateLabel: "Day 12 · 2 Days Ago",
    timestamp: Date.now() - 2 * 86400000,
    reaction: "comfortable",
    routineSummary: "Salicylic Wash + Niacinamide Lotion",
    productsUsed: ["salicylic-wash", "niacinamide-lotion"],
    tags: ["3x/wk Cadence Resumed"],
    note: "Back on 3x/week rhythm — zero dryness after sealing with lotion.",
  },
  {
    id: "demo-day-11",
    dateLabel: "Day 11 · 3 Days Ago",
    timestamp: Date.now() - 3 * 86400000,
    reaction: "comfortable",
    routineSummary: "Niacinamide Lotion + SPF50+ Sunscreen",
    productsUsed: ["niacinamide-lotion", "sunscreen"],
    tags: ["Auto Recovery Day", "Barrier Restored"],
    note: "Skin feels calm and hydrated again after skipping acids for 48h.",
  },
  {
    id: "demo-day-9",
    dateLabel: "Day 9 · 5 Days Ago",
    timestamp: Date.now() - 5 * 86400000,
    reaction: "tight",
    routineSummary: "Salicylic Wash Only",
    productsUsed: ["salicylic-wash"],
    tags: ["Smart Guard Recovery Triggered", "Cadence Held at 3x/wk"],
    note: "Tried back-to-back BHA days without lotion; skin felt tight and slightly dry.",
  },
  {
    id: "demo-day-7",
    dateLabel: "Day 7 · 7 Days Ago",
    timestamp: Date.now() - 7 * 86400000,
    reaction: "comfortable",
    routineSummary: "Niacinamide Lotion + SPF50+ Sunscreen",
    productsUsed: ["niacinamide-lotion", "sunscreen"],
    tags: ["48h Buffer Respected", "Zero Rash"],
    note: "Stuck to soothing lotion & sunscreen during lockout — zero stinging!",
  },
  {
    id: "demo-day-6",
    dateLabel: "Day 6 · 8 Days Ago",
    timestamp: Date.now() - 8 * 86400000,
    reaction: "comfortable",
    routineSummary: "Niacinamide Lotion + SPF50+ Sunscreen",
    productsUsed: ["niacinamide-lotion", "sunscreen"],
    tags: ["Grooming: Hair removal cream", "48h Acid Lockout"],
    note: "Used underarm hair removal cream — SafeStart paused both acids for 48h.",
  },
  {
    id: "demo-day-5",
    dateLabel: "Day 5 · 9 Days Ago",
    timestamp: Date.now() - 9 * 86400000,
    reaction: "comfortable",
    routineSummary: "Salicylic Wash + Niacinamide Lotion",
    productsUsed: ["salicylic-wash", "niacinamide-lotion"],
    tags: ["Ramp-Up On Track"],
    note: "Skin starting to feel smoother after shower.",
  },
  {
    id: "demo-day-3",
    dateLabel: "Day 3 · 11 Days Ago",
    timestamp: Date.now() - 11 * 86400000,
    reaction: "comfortable",
    routineSummary: "Salicylic Wash + Niacinamide Lotion + SPF50+ Sunscreen",
    productsUsed: ["salicylic-wash", "niacinamide-lotion", "sunscreen"],
    tags: ["60s Contact Time"],
    note: "Felt clean; applying Niacinamide Lotion right away kept skin soft.",
  },
  {
    id: "demo-day-1",
    dateLabel: "Day 1 · 13 Days Ago",
    timestamp: Date.now() - 13 * 86400000,
    reaction: "tingle",
    routineSummary: "Salicylic Wash + Niacinamide Lotion",
    productsUsed: ["salicylic-wash", "niacinamide-lotion"],
    tags: ["First Active Wash"],
    note: "First try — mild tingle on shoulders that faded quickly.",
  },
];

export const INITIAL_LOGS: ShowerLogEntry[] = [
  {
    id: "log-1",
    dateLabel: "Day 6 · Yesterday, 8:30 PM",
    timestamp: Date.now() - 86400000,
    reaction: "comfortable",
    routineSummary: "Niacinamide Lotion + SPF50+ Sunscreen",
    productsUsed: ["niacinamide-lotion", "sunscreen"],
    tags: ["Grooming: Hair removal cream", "48h Acid Lockout"],
    note: "Paused acids after hair removal cream — zero stinging.",
  },
  {
    id: "log-2",
    dateLabel: "Day 4 · 3 Days Ago",
    timestamp: Date.now() - 3 * 86400000,
    reaction: "tight",
    routineSummary: "Salicylic Wash Only",
    productsUsed: ["salicylic-wash"],
    tags: ["Smart Guard Recovery Triggered"],
    note: "Back felt slightly tight when I skipped moisturizer after BHA wash.",
  },
  {
    id: "log-3",
    dateLabel: "Day 2 · 5 Days Ago",
    timestamp: Date.now() - 5 * 86400000,
    reaction: "tingle",
    routineSummary: "Salicylic Wash + Niacinamide Lotion",
    productsUsed: ["salicylic-wash", "niacinamide-lotion"],
    tags: ["60s contact time", "Ramp-up"],
  },
];

export const INITIAL_COACH_MESSAGES: CoachMessage[] = [
  {
    id: "msg-user-1",
    role: "user",
    timestampLabel: "Yesterday · 8:42 PM",
    text: "I used hair removal cream under my arms yesterday. Can I use my 1% Salicylic Wash or 4% AHA BHA Roll-On tonight?",
  },
  {
    id: "msg-ai-1",
    role: "assistant",
    timestampLabel: "Yesterday · 8:42 PM",
    reply: {
      badgeLabel: "48h Lockout",
      badgeTone: "lockout",
      calloutTitle: "Pause both acids until tomorrow evening",
      calloutBody:
        "Skip both the 4% AHA BHA Roll-On and 1% Salicylic Acid Body Wash on treated areas for a full 48 hours after chemical depilation.",
      summary:
        "Depilatory creams are highly alkaline and temporarily thin the outer skin barrier. Applying AHA or BHA acids within 48 hours can trigger painful chemical rashes and stinging that last 2–3 days.",
      actionSteps: [
        "Rinse gently with plain cool water and seal with 10% Niacinamide Body Lotion to calm the barrier.",
        "Keep using Ultra Light Sunscreen SPF50+ during the day — it is non-exfoliating and completely safe.",
        "Resume your acids safely once your 48-hour SafeStart timer clears.",
      ],
      nextStepTip:
        "Next safe acid window: Tomorrow evening after your 48h buffer completes.",
      referenceTag: "SafeStart 48h Grooming Guard",
    },
  },
];

export const COACH_STARTER_CHIPS = [
  {
    icon: "bolt",
    label: "Why did my skin feel tight on Day 9?",
  },
  {
    icon: "content_cut",
    label: "What is safe during my 48h hair-removal pause?",
  },
  {
    icon: "calendar_month",
    label: "How do I know if the wash is still working?",
  },
  {
    icon: "help",
    label: "Does Salicylic Acid Body Wash fix body odour?",
  },
];

export const DEFAULT_SAFESTART_STATE: SafeStartState = {
  activeTab: "fit-check",
  selectedProducts: ["salicylic-wash", "aha-rollon", "sunscreen"],
  activePreset: "summer-trio",
  concerns: ["body-acne", "strawberry-skin"],
  sensitivity: "dry",
  hairRemoval: "cream",
  groomingGuard: {
    cream: true,
    shave: false,
    sun: false,
  },
  completedStepsToday: ["sunscreen"],
  cycleDay: 6,
  weeklyCompleted: 2,
  sosActive: false,
  day14ReminderEnabled: false,
  savedNotes: [
    "Always pause 1% Salicylic Wash & 4% AHA BHA Roll-On for 48h after depilatory hair removal cream.",
  ],
  logs: INITIAL_LOGS,
  coachMessages: INITIAL_COACH_MESSAGES,
  demoDay: null,
};
