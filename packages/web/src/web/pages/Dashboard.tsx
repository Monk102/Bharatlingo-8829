import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { authClient } from "../lib/auth";
import { StreakBadge } from "../components/StreakBadge";
import { XPBar } from "../components/XPBar";
import { LanguageCard, LANGUAGES } from "../components/LanguageCard";

interface ProgressRow {
  languageCode: string;
  xp: number;
  streak: number;
  level: string;
  lastStudied: string | null;
}

interface LeaderEntry {
  rank: number;
  userId: string;
  userName: string;
  totalXP: number;
}

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [leaders, setLeaders] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      if (!data?.session) { navigate("/auth"); return; }
      setUser(data.user);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetch("/api/progress").then(r => r.json()),
      fetch("/api/leaderboard?period=weekly&limit=5").then(r => r.json()),
    ]).then(([prog, lead]) => {
      setProgress(prog.progress ?? []);
      setLeaders(lead.leaderboard ?? []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  async function handleLogout() {
    await authClient.signOut();
    navigate("/");
  }

  const global = progress.find(p => p.languageCode === "all");
  const langProgress = progress.filter(p => p.languageCode !== "all");

  // Merge with LANGUAGES list
  const languageRows = LANGUAGES.map(lang => {
    const row = langProgress.find(p => p.languageCode === lang.code);
    return { ...lang, xp: row?.xp ?? 0, level: row?.level };
  });

  const globalXP = global?.xp ?? 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]">
        <div className="flex flex-col items-center gap-3">
          <span className="text-4xl animate-spin-slow">🗣️</span>
          <p className="text-[var(--color-text-muted)]">Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] pb-20">
      {/* Top nav */}
      <nav className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b"
        style={{ background: "rgba(15,17,23,0.9)", backdropFilter: "blur(12px)", borderColor: "var(--color-border)" }}>
        <div className="flex items-center gap-2">
          <span className="text-xl">🗣️</span>
          <span className="font-black gradient-text">LinguaXP</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/leaderboard")}
            className="text-sm font-bold px-3 py-1.5 rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors">
            🏆 Ranks
          </button>
          <button onClick={() => navigate("/progress")}
            className="text-sm font-bold px-3 py-1.5 rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors">
            📊 Progress
          </button>
          <button onClick={handleLogout}
            className="text-sm font-bold px-3 py-1.5 rounded-xl"
            style={{ background: "var(--color-surface2)", color: "var(--color-text-muted)" }}>
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-5 pt-6 flex flex-col gap-6">
        {/* Welcome + global stats */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h1 className="text-2xl font-black">
              Hey {user?.name?.split(" ")[0] ?? "Learner"} 👋
            </h1>
            <p className="text-[var(--color-text-muted)] text-sm mt-0.5">Keep up your streak today!</p>
          </div>
          <div className="flex items-center gap-3">
            <StreakBadge count={global?.streak ?? 0} />
          </div>
        </div>

        {/* Global XP bar */}
        <div className="p-5 rounded-2xl glass-card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-[var(--color-text-muted)] font-bold uppercase tracking-wider">Total XP</p>
              <p className="text-3xl font-black gradient-text">{globalXP}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[var(--color-text-muted)]">Level</p>
              <p className="font-black text-lg">{global?.level ?? "Beginner"}</p>
            </div>
          </div>
          <XPBar xp={globalXP} level={global?.level ?? "Beginner"} />

        </div>

        {/* Languages */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-lg">Languages</h2>
            <span className="text-xs text-[var(--color-text-muted)]">Tap to practice</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {languageRows.map(lang => (
              <LanguageCard
                key={lang.code}
                language={lang}
                xp={lang.xp}
                level={lang.level}
                onClick={() => navigate(`/learn/${lang.code}`)}
              />
            ))}
          </div>
        </div>

        {/* Leaderboard preview */}
        {leaders.length > 0 && (
          <div className="p-5 rounded-2xl glass-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-black text-base">🏆 Weekly Top 5</h2>
              <button onClick={() => navigate("/leaderboard")}
                className="text-xs font-bold"
                style={{ color: "var(--color-primary)" }}>
                See all →
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {leaders.map((entry) => {
                const medals: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };
                const isMe = entry.userId === user?.id;
                return (
                  <div
                    key={entry.userId}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl transition-all"
                    style={{
                      background: isMe ? "rgba(108,99,255,0.15)" : "transparent",
                      border: isMe ? "1px solid rgba(108,99,255,0.3)" : "1px solid transparent",
                    }}
                  >
                    <span className="text-lg w-6 text-center">
                      {medals[entry.rank] ?? `#${entry.rank}`}
                    </span>
                    <span className="flex-1 font-bold text-sm">
                      {isMe ? "You" : entry.userName}
                    </span>
                    <span className="text-sm font-black" style={{ color: "var(--color-primary)" }}>
                      {entry.totalXP} XP
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
