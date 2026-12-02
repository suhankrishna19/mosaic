export type TabId = "fit-check" | "today" | "log-progress" | "ai-coach";

export type ProductId =
  | "salicylic-wash"
  | "aha-rollon"
  | "niacinamide-lotion"
  | "sunscreen";

export type ConcernId =
  | "body-acne"
  | "strawberry-skin"
  | "underarm-odour"
  | "rough-dryness";

export type SensitivityId = "oily" | "normal" | "dry" | "very-sensitive";

export type HairRemovalId = "cream" | "shaving" | "waxing" | "none";

export type ReactionId = "comfortable" | "tingle" | "tight" | "irritated";

export interface GroomingGuardState {
  cream: boolean;
  shave: boolean;
  sun: boolean;
}

export interface ShowerLogEntry {
  id: string;
  dateLabel: string;
  timestamp: number;
  reaction: ReactionId;
  routineSummary: string;
  productsUsed: ProductId[];
  tags: string[];
  note?: string;
}

export interface CoachStructuredReply {
  badgeLabel: string;
  badgeTone: "lockout" | "verified" | "caution";
  calloutTitle?: string;
  calloutBody?: string;
  summary: string;
  actionSteps: string[];
  nextStepTip?: string;
  referenceTag: string;
  timelineCard?: {
    title: string;
    phaseLabel: string;
    progressPercent: number;
    leftLabel: string;
    leftValue: string;
    rightLabel: string;
    rightValue: string;
  };
}

export interface CoachMessage {
  id: string;
  role: "user" | "assistant";
  timestampLabel: string;
  text?: string;
  attachedImagePreview?: string;
  reply?: CoachStructuredReply;
  helpful?: boolean;
  savedToNotes?: boolean;
  reminderSet?: boolean;
}

export interface SafeStartState {
  activeTab: TabId;
  selectedProducts: ProductId[];
  activePreset: string | null;
  concerns: ConcernId[];
  sensitivity: SensitivityId;
  hairRemoval: HairRemovalId;
  groomingGuard: GroomingGuardState;
  completedStepsToday: ProductId[];
  cycleDay: number;
  weeklyCompleted: number;
  sosActive: boolean;
  day14ReminderEnabled: boolean;
  savedNotes: string[];
  logs: ShowerLogEntry[];
  coachMessages: CoachMessage[];
  demoDay: number | null; // null when live personal mode, or 1 | 6 | 9 | 14 in 14-day demo preview
}
