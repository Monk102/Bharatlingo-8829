interface StreakBadgeProps {
  count: number;
  large?: boolean;
}

export function StreakBadge({ count, large = false }: StreakBadgeProps) {
  const isActive = count > 0;

  return (
    <div
      className={`flex items-center gap-2 rounded-2xl font-black transition-all ${large ? "px-5 py-3 text-xl" : "px-3 py-2 text-sm"} ${isActive ? "animate-fire-pulse" : ""}`}
      style={{
        background: isActive
          ? "linear-gradient(135deg, rgba(251,146,60,0.2), rgba(251,191,36,0.2))"
          : "rgba(46,49,84,0.5)",
        border: isActive ? "2px solid rgba(251,146,60,0.5)" : "2px solid var(--color-border)",
        color: isActive ? "#FB923C" : "var(--color-text-muted)",
        boxShadow: isActive ? "0 0 16px rgba(251,146,60,0.3)" : "none",
      }}>
      <span className={large ? "text-2xl" : "text-base"}>🔥</span>
      <span>{count}</span>
      {large && <span className="text-sm font-semibold opacity-70">day streak</span>}
    </div>
  );
}
