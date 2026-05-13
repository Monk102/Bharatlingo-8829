import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { authClient } from "../lib/auth";

interface LeaderEntry {
  rank: number;
  userId: string;
  userName: string;
  totalXP: number;
}

export default function Leaderboard() {
  const [, navigate] = useLocation();
  const [period, setPeriod] = useState<"weekly" | "monthly" | "all_time">("weekly");
  const [entries, setEntries] = useState<LeaderEntry[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      if (!data?.session) { navigate("/auth"); return; }
      setUserId(data.user.id);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?period=${period}&limit=20`)
      .then(r => r.json())
      .then(d => { setEntries(d.leaderboard ?? []); setLoading(false); });
  }, [period]);

  const medals: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

  const myEntry = entries.find(e => e.userId === userId);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center gap-4 px-5 py-4 border-b"
        style={{ background: "rgba(15,17,23,0.9)", backdropFilter: "blur(12px)", borderColor: "var(--color-border)" }}>
        <button
          onClick={() => navigate("/dashboard")}
          className="w-9 h-9 rounded-xl flex items-center justify-center font-bold"
          style={{ background: "var(--color-surface2)", color: "var(--color-text-muted)" }}
        >
          ←
        </button>
        <h1 className="font-black text-xl">🏆 Leaderboard</h1>
      </div>

      <div className="max-w-2xl mx-auto px-5 pt-6 flex flex-col gap-5">
        {/* Period tabs */}
        <div className="flex gap-2 p-1 rounded-2xl"
          style={{ background: "var(--color-surface)" }}>
          {(["weekly", "monthly", "all_time"] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className="flex-1 py-2 rounded-xl font-bold text-sm transition-all capitalize"
              style={period === p
                ? { background: "var(--color-primary)", color: "#fff" }
                : { color: "var(--color-text-muted)" }
              }
            >
              {p === "all_time" ? "All Time" : p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        {/* My rank banner (if not in top 3) */}
        {myEntry && myEntry.rank > 3 && (
          <div className="p-4 rounded-2xl"
            style={{ background: "rgba(108,99,255,0.12)", border: "1px solid rgba(108,99,255,0.3)" }}>
            <div className="flex items-center gap-3">
              <span className="text-xl font-black" style={{ color: "var(--color-primary)" }}>#{myEntry.rank}</span>
              <span className="flex-1 font-bold">You</span>
              <span className="font-black" style={{ color: "var(--color-primary)" }}>{myEntry.totalXP} XP</span>
            </div>
          </div>
        )}

        {/* Leaderboard list */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <p className="text-[var(--color-text-muted)]">Loading...</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🏁</p>
            <p className="font-bold text-lg">No entries yet</p>
            <p className="text-[var(--color-text-muted)] text-sm mt-1">Complete a session to appear here!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {entries.map((entry, i) => {
              const isMe = entry.userId === userId;
              const isTop3 = entry.rank <= 3;
              return (
                <div
                  key={entry.userId}
                  className="flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all"
                  style={{
                    background: isMe
                      ? "rgba(108,99,255,0.12)"
                      : isTop3
                      ? `rgba(251,191,36,0.06)`
                      : "var(--color-surface)",
                    border: isMe
                      ? "1px solid rgba(108,99,255,0.35)"
                      : isTop3
                      ? "1px solid rgba(251,191,36,0.2)"
                      : "1px solid var(--color-border)",
                    animation: `slide-up ${0.05 * i}s ease both`,
                  }}
                >
                  {/* Rank */}
                  <div className="w-8 text-center">
                    {medals[entry.rank] ? (
                      <span className="text-2xl">{medals[entry.rank]}</span>
                    ) : (
                      <span className="text-sm font-black text-[var(--color-text-muted)]">#{entry.rank}</span>
                    )}
                  </div>

                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate" style={{ color: isMe ? "var(--color-primary)" : "var(--color-text)" }}>
                      {isMe ? "You 👈" : entry.userName}
                    </p>
                  </div>

                  {/* XP */}
                  <div className="text-right">
                    <p className="font-black text-base" style={{ color: isTop3 ? "#FBBF24" : "var(--color-primary)" }}>
                      {entry.totalXP.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-[var(--color-text-muted)]">XP</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
