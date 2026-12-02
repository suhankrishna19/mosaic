import { TabId } from "../types/safestart";

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: "fit-check", label: "Fit Check", icon: "checklist" },
  { id: "today", label: "Today", icon: "light_mode" },
  { id: "log-progress", label: "Log & Progress", icon: "monitoring" },
  { id: "ai-coach", label: "AI Coach", icon: "smart_toy" },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Bottom tab navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-surface/95 backdrop-blur-xl shadow-[0_-2px_16px_rgba(50,10,42,0.06)] border-t border-outline-variant/20"
    >
      <div className="grid grid-cols-4 items-center h-14 max-w-xl mx-auto px-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] w-full transition-all active:scale-95 cursor-pointer ${
                isActive
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span
                className={`material-symbols-outlined text-[21px] leading-none ${
                  isActive ? "material-symbols-filled" : ""
                }`}
              >
                {item.icon}
              </span>
              <span className="font-label-sm text-[10px] leading-tight text-center tracking-normal whitespace-nowrap">
                {item.label}
              </span>
              <span
                className={`w-1 h-1 rounded-full bg-secondary transition-transform duration-200 ${
                  isActive ? "scale-100" : "scale-0"
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
