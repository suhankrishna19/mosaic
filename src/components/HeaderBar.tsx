import { useState } from "react";
import { BODYWISE_LOGO_URL } from "../data/safestartData";
import { TabId } from "../types/safestart";

interface HeaderBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  demoDay: number | null;
  onToggleDemo: () => void;
  onRequestReset: () => void;
  onOpenProfile: () => void;
  hasActiveLockout: boolean;
}

const TAB_LABELS: Record<TabId, string> = {
  "fit-check": "Fit Check",
  today: "Today",
  "log-progress": "Log & Progress",
  "ai-coach": "AI Coach",
};

const DESKTOP_TABS: Array<{ id: TabId; label: string }> = [
  { id: "fit-check", label: "Fit Check" },
  { id: "today", label: "Today" },
  { id: "log-progress", label: "Log & Progress" },
  { id: "ai-coach", label: "AI Coach" },
];

export function HeaderBar({
  activeTab,
  onSelectTab,
  demoDay,
  onToggleDemo,
  onRequestReset,
  onOpenProfile,
  hasActiveLockout,
}: HeaderBarProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 pt-safe bg-surface/95 backdrop-blur-xl shadow-[0_1px_12px_rgba(50,10,42,0.05)] border-b border-outline-variant/20">
      <div className="min-h-[60px] py-2 max-w-6xl mx-auto px-3.5 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Left: Clean Brand Lockup */}
        <div className="flex flex-col justify-center min-w-0 leading-tight">
          <div className="flex items-center gap-1.5 min-w-0">
            {!logoFailed ? (
              <img
                src={BODYWISE_LOGO_URL}
                alt="Be Bodywise"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-3.5 w-auto object-contain shrink-0 hidden sm:block"
              />
            ) : null}
            <span className="font-label-md text-[13px] sm:text-[14px] text-primary font-bold tracking-tight whitespace-nowrap">
              Bodywise SafeStart
            </span>
            <span className="hidden md:inline text-[11px] text-outline truncate">
              · {TAB_LABELS[activeTab]}
            </span>
          </div>
          <div className="flex items-center gap-1 mt-0.5 text-[10px] text-on-tertiary-fixed-variant font-medium leading-none">
            <span className="material-symbols-outlined text-[12px] leading-none shrink-0">
              verified_user
            </span>
            <span className="whitespace-nowrap">Private on this device</span>
          </div>
        </div>

        {/* Center: Desktop Tab Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          {DESKTOP_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`relative py-2 px-1 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? "text-primary font-semibold"
                    : "text-on-surface-variant hover:text-primary font-medium"
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-secondary rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Demo Toggle, Reset, Notes Drawer */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleDemo}
            className={`inline-flex items-center justify-center px-2.5 sm:px-3 min-h-[36px] rounded-full transition-colors font-label-sm text-[11px] font-semibold shadow-[0_1px_4px_rgba(74,32,64,0.06)] active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
              demoDay !== null
                ? "bg-primary text-on-primary"
                : "bg-surface-container text-on-surface hover:bg-surface-container-high"
            }`}
          >
            <span
              className={`material-symbols-outlined text-[15px] mr-1 ${
                demoDay !== null ? "text-primary-fixed" : "text-secondary"
              }`}
            >
              {demoDay !== null ? "stop_circle" : "play_circle"}
            </span>
            <span className="hidden xs:inline sm:inline">
              {demoDay !== null ? `Demo: Day ${demoDay}` : "14-Day Demo"}
            </span>
            <span className="xs:hidden sm:hidden">
              {demoDay !== null ? `Day ${demoDay}` : "Demo"}
            </span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            aria-label="Reset my local data"
            title="Reset My Data (Clears localStorage)"
            className="w-9 h-9 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container transition-colors active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              restart_alt
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open saved notes & summary"
            title="Saved Routine Notes & Privacy Summary"
            className="relative w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-primary flex items-center justify-center shrink-0 transition-colors active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              bookmark
            </span>
            {hasActiveLockout && (
              <span
                className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-secondary border-2 border-surface"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
