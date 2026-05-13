interface XPBarProps {
  xp: number;
  level: string;
  compact?: boolean;
}

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "#6C63FF",
  Learner: "#22D3EE",
  Fluent: "#4ADE80",
  Master: "#FBBF24",
  Legend: "#F472B6",
};

const LEVEL_THRESHOLDS: Record<string, [number, number]> = {
  Beginner: [0, 200],
  Learner: [200, 800],
  Fluent: [800, 2000],
  Master: [2000, 5000],
  Legend: [5000, 10000],
};

export function XPBar({ xp, level, compact = false }: XPBarProps) {
  const color = LEVEL_COLORS[level] || "#6C63FF";
  const [min, max] = LEVEL_THRESHOLDS[level] || [0, 200];
  const progress = Math.min(100, Math.max(0, ((xp - min) / (max - min)) * 100));

  return (
    <div className={`flex flex-col gap-1 ${compact ? "" : "gap-2"}`}>
      <div className="flex items-center justify-between">
        <span className={`font-black ${compact ? "text-xs" : "text-sm"}`} style={{ color }}>
          {level}
        </span>
        <span className={`font-bold text-[var(--color-text-muted)] ${compact ? "text-xs" : "text-sm"}`}>
          {xp} XP
        </span>
      </div>
      <div className={`w-full rounded-full overflow-hidden ${compact ? "h-2" : "h-3"}`}
        style={{ background: "var(--color-border)" }}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${progress}%`,
            background: `linear-gradient(90deg, ${color}, ${color}aa)`,
            boxShadow: `0 0 8px ${color}66`,
          }}
        />
      </div>
      {!compact && (
        <p className="text-xs text-[var(--color-text-muted)]">
          {max - xp > 0 ? `${max - xp} XP to next level` : "Max level!"}
        </p>
      )}
    </div>
  );
}
