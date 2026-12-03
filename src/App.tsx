import { useEffect, useMemo, useState } from "react";
import { AICoachView } from "./components/AICoachView";
import { BottomNav } from "./components/BottomNav";
import { DemoBanner } from "./components/DemoBanner";
import { FitCheckView } from "./components/FitCheckView";
import { HeaderBar } from "./components/HeaderBar";
import { LogProgressView } from "./components/LogProgressView";
import { ProfileDrawer } from "./components/ProfileDrawer";
import { ResetConfirmModal } from "./components/ResetConfirmModal";
import { SOSModal } from "./components/SOSModal";
import { TodayRoutineView } from "./components/TodayRoutineView";
import {
  BUNDLE_PRESETS,
  CONCERN_OPTIONS,
  DEFAULT_SAFESTART_STATE,
  DEMO_14DAY_LOGS,
  PRODUCTS,
  SENSITIVITY_OPTIONS,
} from "./data/safestartData";
import {
  CoachMessage,
  CoachStructuredReply,
  ConcernId,
  GroomingGuardState,
  HairRemovalId,
  ProductId,
  ReactionId,
  SafeStartState,
  SensitivityId,
  TabId,
} from "./types/safestart";
import {
  computeCompatibility,
  formatSelectedProductNames,
  generateLocalCoachFallback,
  getHairRemovalLabel,
  isProductPausedToday,
} from "./utils/compatibility";

const STORAGE_KEY = "bodywise_safestart_v1";

function loadInitialState(): SafeStartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAFESTART_STATE;
    const parsed = JSON.parse(raw) as Partial<SafeStartState>;
    return {
      ...DEFAULT_SAFESTART_STATE,
      ...parsed,
      groomingGuard: {
        ...DEFAULT_SAFESTART_STATE.groomingGuard,
        ...(parsed.groomingGuard ?? {}),
      },
      logs:
        Array.isArray(parsed.logs) && parsed.logs.length > 0
          ? parsed.logs
          : DEFAULT_SAFESTART_STATE.logs,
      coachMessages:
        Array.isArray(parsed.coachMessages) && parsed.coachMessages.length > 0
          ? parsed.coachMessages
          : DEFAULT_SAFESTART_STATE.coachMessages,
      demoDay: null,
    };
  } catch {
    return DEFAULT_SAFESTART_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<SafeStartState>(loadInitialState);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [isSendingCoach, setIsSendingCoach] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const toPersist = { ...state, demoDay: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  // Derive effective state when 14-Day Demo Preview is active (fictional 9-log journey, zero real PII)
  const effectiveState = useMemo<SafeStartState>(() => {
    if (state.demoDay === null) return state;
    const demoBase: Partial<SafeStartState> = {
      selectedProducts: [
        "salicylic-wash",
        "aha-rollon",
        "niacinamide-lotion",
        "sunscreen",
      ],
      activePreset: "complete-guard",
      concerns: ["body-acne", "strawberry-skin"],
      sensitivity: "dry",
      hairRemoval: "cream",
      logs: DEMO_14DAY_LOGS,
      sosActive: false,
    };
    if (state.demoDay === 1) {
      return {
        ...state,
        ...demoBase,
        cycleDay: 1,
        weeklyCompleted: 1,
        groomingGuard: { cream: false, shave: false, sun: false },
        logs: DEMO_14DAY_LOGS.slice(-1),
      };
    }
    if (state.demoDay === 9) {
      return {
        ...state,
        ...demoBase,
        cycleDay: 9,
        weeklyCompleted: 2,
        groomingGuard: { cream: false, shave: false, sun: false },
        logs: DEMO_14DAY_LOGS.slice(3),
      };
    }
    if (state.demoDay === 14) {
      return {
        ...state,
        ...demoBase,
        cycleDay: 14,
        weeklyCompleted: 3,
        groomingGuard: { cream: false, shave: false, sun: false },
        logs: DEMO_14DAY_LOGS,
      };
    }
    return {
      ...state,
      ...demoBase,
      cycleDay: 6,
      weeklyCompleted: 2,
      groomingGuard: { cream: true, shave: false, sun: false },
      logs: DEMO_14DAY_LOGS.slice(5),
    };
  }, [state]);

  const compatibility = useMemo(
    () => computeCompatibility(effectiveState),
    [effectiveState]
  );

  // Navigation
  const handleSelectTab = (tab: TabId) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Demo Preview handlers
  const handleToggleDemo = () => {
    setState((prev) => {
      if (prev.demoDay === null) {
        showToast("Demo Mode active (9 fictional logs) · Ask AI Coach about Day 9 or test 48h Lockout.");
        return { ...prev, demoDay: 14 };
      }
      showToast("Returned to your live on-device routine.");
      return { ...prev, demoDay: null };
    });
  };

  // Reset handlers
  const handleConfirmReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_SAFESTART_STATE);
    setResetModalOpen(false);
    setCoachError(null);
    showToast("Private local data cleared. Ready for a fresh SafeStart session.");
  };

  // Fit Check handlers
  const handleSelectPreset = (presetId: string, products: ProductId[]) => {
    setState((prev) => ({
      ...prev,
      activePreset: presetId,
      selectedProducts: products,
    }));
  };

  const handleToggleProduct = (productId: ProductId) => {
    setState((prev) => {
      const exists = prev.selectedProducts.includes(productId);
      const nextProducts = exists
        ? prev.selectedProducts.filter((p) => p !== productId)
        : [...prev.selectedProducts, productId];

      const matchingPreset = BUNDLE_PRESETS.find(
        (preset) =>
          preset.products.length === nextProducts.length &&
          preset.products.every((p) => nextProducts.includes(p))
      );

      return {
        ...prev,
        selectedProducts: nextProducts,
        activePreset: matchingPreset?.id ?? null,
      };
    });
  };

  const handleToggleConcern = (concernId: ConcernId) => {
    setState((prev) => {
      const exists = prev.concerns.includes(concernId);
      const next = exists
        ? prev.concerns.filter((c) => c !== concernId)
        : [...prev.concerns, concernId];
      return { ...prev, concerns: next };
    });
  };

  const handleSelectSensitivity = (sensitivity: SensitivityId) => {
    setState((prev) => ({ ...prev, sensitivity }));
  };

  const handleSelectHairRemoval = (hairRemoval: HairRemovalId) => {
    setState((prev) => ({
      ...prev,
      hairRemoval,
      groomingGuard: {
        ...prev.groomingGuard,
        cream: hairRemoval === "cream" ? true : prev.groomingGuard.cream,
      },
    }));
  };

  const handleBuildPlan = () => {
    setState((prev) => ({
      ...prev,
      activeTab: "today",
      demoDay: null,
    }));
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast(
      `Plan updated: ${compatibility.weeklyTarget}x/week cadence ready in Today.`
    );
  };

  // Today Routine handlers
  const handleToggleGuard = (key: keyof GroomingGuardState) => {
    setState((prev) => {
      const nextVal = !prev.groomingGuard[key];
      const nextGuard = { ...prev.groomingGuard, [key]: nextVal };
      return {
        ...prev,
        demoDay: null,
        groomingGuard: nextGuard,
      };
    });
  };

  const handleToggleStepComplete = (productId: ProductId) => {
    setState((prev) => {
      const exists = prev.completedStepsToday.includes(productId);
      return {
        ...prev,
        completedStepsToday: exists
          ? prev.completedStepsToday.filter((id) => id !== productId)
          : [...prev.completedStepsToday, productId],
      };
    });
  };

  const handleCompleteRoutine = () => {
    const usedProducts = effectiveState.selectedProducts.filter(
      (id) => !isProductPausedToday(id, effectiveState)
    );
    const summaryNames = usedProducts
      .map((id) => PRODUCTS.find((p) => p.id === id)?.shortName)
      .filter((n): n is string => Boolean(n));

    const newLog = {
      id: `user-log-${Date.now()}`,
      dateLabel: "Today · Just now",
      timestamp: Date.now(),
      reaction: "comfortable" as ReactionId,
      routineSummary:
        summaryNames.length > 0
          ? summaryNames.join(" + ")
          : "Barrier Recovery Rinse",
      productsUsed: usedProducts,
      tags: compatibility.hasLockout
        ? ["48h Buffer Respected", "Logged from Today"]
        : ["Logged from Today", "Barrier Calm"],
    };

    setState((prev) => {
      const nextCompleted = Math.min(
        compatibility.weeklyTarget,
        prev.weeklyCompleted + 1
      );
      return {
        ...prev,
        demoDay: null,
        weeklyCompleted: nextCompleted,
        completedStepsToday: usedProducts,
        logs: [newLog, ...prev.logs],
      };
    });

    showToast(
      `Shower logged! Weekly progress: ${Math.min(
        compatibility.weeklyTarget,
        state.weeklyCompleted + 1
      )} of ${compatibility.weeklyTarget} sessions complete.`
    );
  };

  // Log & Progress handlers
  const handleSaveLog = ({
    productsUsed,
    reaction,
    note,
  }: {
    productsUsed: ProductId[];
    reaction: ReactionId;
    note: string;
  }) => {
    const names = productsUsed
      .map((id) => PRODUCTS.find((p) => p.id === id)?.shortName)
      .filter((n): n is string => Boolean(n));

    const tags: string[] = [];
    if (compatibility.hasLockout) tags.push("Active Paused");
    if (reaction === "tight" || reaction === "irritated") {
      tags.push("Smart Guard Recovery Triggered");
    } else {
      tags.push("Logged successfully");
    }

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });

    const entry = {
      id: `user-log-${Date.now()}`,
      dateLabel: `Today, ${nowTime}`,
      timestamp: Date.now(),
      reaction,
      routineSummary:
        names.length > 0 ? names.join(" + ") : "Gentle Water Rinse Only",
      productsUsed,
      tags,
      note: note || undefined,
    };

    setState((prev) => ({
      ...prev,
      demoDay: null,
      logs: [entry, ...prev.logs],
      weeklyCompleted:
        productsUsed.includes("salicylic-wash") ||
        productsUsed.includes("aha-rollon")
          ? Math.min(compatibility.weeklyTarget, prev.weeklyCompleted + 1)
          : prev.weeklyCompleted,
      sosActive: reaction === "irritated" ? true : prev.sosActive,
    }));

    if (reaction === "irritated") {
      showToast(
        "Redness logged · Emergency Barrier Rest automatically enabled for safety."
      );
    } else if (reaction === "tight") {
      showToast(
        "Tightness logged · Smart Guard scheduled extra moisturization recovery."
      );
    } else {
      showToast("Today's 10-second shower log saved privately on this device.");
    }
  };

  const handleDeleteLog = (id: string) => {
    setState((prev) => ({
      ...prev,
      logs: prev.logs.filter((l) => l.id !== id),
    }));
  };

  // SOS Handlers
  const handleActivateSOS = () => {
    setState((prev) => ({ ...prev, sosActive: true, demoDay: null }));
    setSosModalOpen(false);
    showToast("72h Barrier-Only Reset active. All exfoliating acids paused.");
  };

  const handleDeactivateSOS = () => {
    setState((prev) => ({ ...prev, sosActive: false }));
    setSosModalOpen(false);
    showToast("Normal SafeStart routine guard resumed.");
  };

  // AI Coach Handlers
  const handleSendCoachMessage = async ({
    text,
    imageBase64,
    imageMimeType,
    imagePreviewUrl,
  }: {
    text: string;
    imageBase64?: string;
    imageMimeType?: string;
    imagePreviewUrl?: string;
  }) => {
    setCoachError(null);
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });

    const userMessage: CoachMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      timestampLabel: `Today · ${nowTime}`,
      text,
      attachedImagePreview: imagePreviewUrl,
    };

    setState((prev) => ({
      ...prev,
      coachMessages: [...prev.coachMessages, userMessage],
    }));

    setIsSendingCoach(true);

    try {
      const sensitivityLabel =
        SENSITIVITY_OPTIONS.find((s) => s.id === effectiveState.sensitivity)
          ?.label ?? "Normal / Combo";
      const concernLabels = effectiveState.concerns
        .map((id) => CONCERN_OPTIONS.find((c) => c.id === id)?.label)
        .filter((v): v is string => Boolean(v));

      const recentHistory = effectiveState.coachMessages.slice(-4).map((m) => ({
        role: m.role,
        text: m.text || m.reply?.summary || "",
      }));

      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          imageBase64,
          imageMimeType,
          context: {
            selectedProducts: formatSelectedProductNames(
              effectiveState.selectedProducts
            ),
            concerns: concernLabels,
            sensitivity: sensitivityLabel,
            hairRemoval: getHairRemovalLabel(effectiveState.hairRemoval),
            groomingGuard: effectiveState.groomingGuard,
            cycleDay: effectiveState.demoDay ?? effectiveState.cycleDay,
            weeklyCompleted: effectiveState.weeklyCompleted,
            weeklyTarget: compatibility.weeklyTarget,
            sosActive: effectiveState.sosActive,
            recentLogs: effectiveState.logs.slice(0, 15).map((l) => ({
              dateLabel: l.dateLabel,
              reaction: l.reaction,
              routineSummary: l.routineSummary,
              note: l.note,
            })),
            history: recentHistory,
          },
        }),
      });

      const data = (await res.json()) as {
        reply?: CoachStructuredReply;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || "SafeStart AI Coach could not process this request."
        );
      }

      const aiMessage: CoachMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        timestampLabel: `Today · ${nowTime}`,
        reply: data.reply,
      };

      setState((prev) => ({
        ...prev,
        coachMessages: [...prev.coachMessages, aiMessage],
      }));
    } catch {
      const fallbackReply = generateLocalCoachFallback(
        text,
        effectiveState,
        compatibility
      );
      const fallbackMsg: CoachMessage = {
        id: `ai-local-${Date.now()}`,
        role: "assistant",
        timestampLabel: `Today · ${nowTime}`,
        reply: fallbackReply,
      };
      setState((prev) => ({
        ...prev,
        coachMessages: [...prev.coachMessages, fallbackMsg],
      }));
    } finally {
      setIsSendingCoach(false);
    }
  };

  const handleToggleHelpful = (msgId: string) => {
    setState((prev) => ({
      ...prev,
      coachMessages: prev.coachMessages.map((m) =>
        m.id === msgId ? { ...m, helpful: !m.helpful } : m
      ),
    }));
  };

  const handleSaveToNotes = (msgId: string, noteText: string) => {
    setState((prev) => {
      const target = prev.coachMessages.find((m) => m.id === msgId);
      if (target?.savedToNotes) return prev;
      return {
        ...prev,
        savedNotes: [noteText, ...prev.savedNotes],
        coachMessages: prev.coachMessages.map((m) =>
          m.id === msgId ? { ...m, savedToNotes: true } : m
        ),
      };
    });
    showToast("Saved guidance to your Skin Profile notes.");
  };

  const handleToggleDay14Reminder = () => {
    setState((prev) => {
      const next = !prev.day14ReminderEnabled;
      showToast(
        next
          ? "Day 14 milestone check reminder enabled."
          : "Day 14 check reminder cleared."
      );
      return { ...prev, day14ReminderEnabled: next };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <HeaderBar
        activeTab={state.activeTab}
        onSelectTab={handleSelectTab}
        demoDay={state.demoDay}
        onToggleDemo={handleToggleDemo}
        onRequestReset={() => setResetModalOpen(true)}
        onOpenProfile={() => setProfileOpen(true)}
        hasActiveLockout={compatibility.hasLockout}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-24 lg:pb-12">
        {state.demoDay !== null && (
          <div className="mb-5">
            <DemoBanner
              demoDay={state.demoDay}
              onSelectDay={(d) =>
                setState((prev) => ({ ...prev, demoDay: d }))
              }
              onExitDemo={() =>
                setState((prev) => ({ ...prev, demoDay: null }))
              }
            />
          </div>
        )}

        {state.activeTab === "fit-check" && (
          <FitCheckView
            state={effectiveState}
            compatibility={compatibility}
            onSelectPreset={handleSelectPreset}
            onToggleProduct={handleToggleProduct}
            onToggleConcern={handleToggleConcern}
            onSelectSensitivity={handleSelectSensitivity}
            onSelectHairRemoval={handleSelectHairRemoval}
            onBuildPlan={handleBuildPlan}
          />
        )}

        {state.activeTab === "today" && (
          <TodayRoutineView
            state={effectiveState}
            compatibility={compatibility}
            onToggleGuard={handleToggleGuard}
            onToggleStepComplete={handleToggleStepComplete}
            onCompleteRoutine={handleCompleteRoutine}
            onOpenSOS={() => setSosModalOpen(true)}
            onGoToFitCheck={() => handleSelectTab("fit-check")}
          />
        )}

        {state.activeTab === "log-progress" && (
          <LogProgressView
            state={effectiveState}
            compatibility={compatibility}
            onSaveLog={handleSaveLog}
            onDeleteLog={handleDeleteLog}
          />
        )}

        {state.activeTab === "ai-coach" && (
          <AICoachView
            state={effectiveState}
            compatibility={compatibility}
            isSending={isSendingCoach}
            coachError={coachError}
            onSendMessage={handleSendCoachMessage}
            onToggleHelpful={handleToggleHelpful}
            onSaveToNotes={handleSaveToNotes}
            onToggleDay14Reminder={handleToggleDay14Reminder}
          />
        )}
      </main>

      <BottomNav activeTab={state.activeTab} onSelectTab={handleSelectTab} />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 max-w-sm w-11/12 bg-primary text-on-primary px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 z-50 transition-all"
        >
          <span className="material-symbols-outlined text-[20px] text-tertiary-fixed shrink-0">
            info
          </span>
          <span className="font-body-sm text-[13px] leading-tight">
            {toastMessage}
          </span>
        </div>
      )}

      {/* Overlays & Modals */}
      <SOSModal
        open={sosModalOpen}
        sosActive={effectiveState.sosActive}
        onClose={() => setSosModalOpen(false)}
        onActivateSOS={handleActivateSOS}
        onDeactivateSOS={handleDeactivateSOS}
        onAskCoach={() => {
          setSosModalOpen(false);
          handleSelectTab("ai-coach");
        }}
      />

      <ProfileDrawer
        open={profileOpen}
        state={effectiveState}
        weeklyTarget={compatibility.weeklyTarget}
        onClose={() => setProfileOpen(false)}
        onGoToFitCheck={() => {
          setProfileOpen(false);
          handleSelectTab("fit-check");
        }}
        onRemoveNote={(index) =>
          setState((prev) => ({
            ...prev,
            savedNotes: prev.savedNotes.filter((_, i) => i !== index),
          }))
        }
      />

      <ResetConfirmModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
