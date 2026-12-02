interface DemoBannerProps {
  demoDay: number;
  onSelectDay: (day: number) => void;
  onExitDemo: () => void;
}

const DEMO_MILESTONES = [
  { day: 1, label: "Day 1 · Baseline" },
  { day: 6, label: "Day 6 · 48h Lockout" },
  { day: 9, label: "Day 9 · Tightness Adapt" },
  { day: 14, label: "Day 14 · Milestone" },
];

export function DemoBanner({
  demoDay,
  onSelectDay,
  onExitDemo,
}: DemoBannerProps) {
  return (
    <div className="bg-primary text-on-primary rounded-2xl p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="material-symbols-outlined text-primary-fixed text-[20px] shrink-0">
          play_circle
        </span>
        <div className="min-w-0">
          <p className="font-label-md font-semibold text-on-primary truncate">
            Demo Mode · Fictional 14-Day Journey (9 Private Logs)
          </p>
          <p className="text-[11px] text-primary-fixed-dim truncate">
            Try toggling &apos;Hair Removal Cream&apos; on Today or asking AI Coach about Day 9 tightness.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {DEMO_MILESTONES.map((item) => {
          const active = demoDay === item.day;
          return (
            <button
              key={item.day}
              type="button"
              onClick={() => onSelectDay(item.day)}
              className={`min-h-[34px] px-2.5 py-1 rounded-full text-[11px] font-label-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-tertiary-fixed text-on-tertiary-fixed"
                  : "bg-primary-container text-primary-fixed hover:bg-primary-container/80"
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onExitDemo}
          className="min-h-[34px] px-2.5 py-1 rounded-full bg-on-primary/15 hover:bg-on-primary/25 text-on-primary text-[11px] font-label-sm font-semibold cursor-pointer whitespace-nowrap"
        >
          Exit Demo
        </button>
      </div>
    </div>
  );
}
