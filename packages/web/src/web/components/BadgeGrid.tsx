interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  earnedAt?: string | null;
}

interface BadgeGridProps {
  badges: Badge[];
}

export function BadgeGrid({ badges }: BadgeGridProps) {
  if (!badges.length) {
    return (
      <div className="text-center py-8 text-[var(--color-text-muted)]">
        <p className="text-4xl mb-2">🏅</p>
        <p className="text-sm">No badges yet — keep practicing!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
      {badges.map((badge) => {
        const earned = !!badge.earnedAt;
        return (
          <div
            key={badge.id}
            className="flex flex-col items-center gap-2 p-3 rounded-2xl transition-all"
            style={{
              background: earned ? "rgba(108,99,255,0.12)" : "rgba(46,49,84,0.4)",
              border: earned ? "1px solid rgba(108,99,255,0.3)" : "1px solid rgba(46,49,84,0.6)",
              opacity: earned ? 1 : 0.5,
              filter: earned ? "none" : "grayscale(100%)",
            }}
            title={badge.description}
          >
            <span className="text-3xl">{badge.icon}</span>
            <p className="text-xs font-bold text-center leading-tight" style={{ color: earned ? "var(--color-text)" : "var(--color-text-muted)" }}>
              {badge.name}
            </p>
            {earned && badge.earnedAt && (
              <p className="text-[10px] text-[var(--color-text-muted)]">
                {new Date(badge.earnedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </p>
            )}
            {!earned && (
              <p className="text-[10px] text-[var(--color-text-muted)]">Locked</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
