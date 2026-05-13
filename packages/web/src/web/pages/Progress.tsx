import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { authClient } from "../lib/auth";
import { BadgeGrid } from "../components/BadgeGrid";
import { LANGUAGES } from "../components/LanguageCard";

interface ProgressRow {
  languageCode: string;
  xp: number;
  streak: number;
  level: string;
  lastStudied: string | null;
}

interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  earnedAt?: string | null;
}

const LEVEL_THRESHOLDS = [
  { name: "Beginner", min: 0, max: 199 },
  { name: "Learner", min: 200, max: 799 },
  { name: "Fluent", min: 800, max: 1999 },
  { name: "Master", min: 2000, max: 4999 },
  { name: "Legend", min: 5000, max: Infinity },
];

function getLevelProgress(xp: number) {
  const idx = LEVEL_THRESHOLDS.findIndex(l => xp <= l.max);
  const current = LEVEL_THRESHOLDS[idx] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const next = LEVEL_THRESHOLDS[idx + 1];
  if (!next) return { percent: 100, label: current.name, xpToNext: 0 };
  const percent = Math.round(((xp - current.min) / (next.min - current.min)) * 100);
  return { percent, label: current.name, xpToNext: next.min - xp };
}

export default function Progress() {
  const [, navigate] = useLocation();
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      if (!data?.session) navigate("/auth");
    });
  }, []);

  useEffect(() => {
    Promise.all([
      fetch("/api/progress").then(r => r.json()),
      fetch("/api/badges").then(r => r.json()),
    ]).then(([prog, bdg]) => {
      setProgress(prog.progress ?? []);
      setBadges(bdg.badges ?? []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const global = progress.find(p => p.languageCode === "all");
  const langRows = progress.filter(p => p.languageCode !== "all");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]">
        <p className="text-[var(--color-text-muted)]">Loading progress...</p>
      </div>
    );
  }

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
        <h1 className="font-black text-xl">📊 My Progress</h1>
      </div>

      <div className="max-w-2xl mx-auto px-5 pt-6 flex flex-col gap-6">
        {/* Global stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl text-center glass-card">
            <p className="text-2xl font-black gradient-text">{global?.xp ?? 0}</p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">Total XP</p>
          </div>
          <div className="p-4 rounded-2xl text-center glass-card">
            <p className="text-2xl font-black" style={{ color: "#FBBF24" }}>🔥 {global?.streak ?? 0}</p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">Day Streak</p>
          </div>
          <div className="p-4 rounded-2xl text-center glass-card">
            <p className="text-2xl font-black" style={{ color: "#4ADE80" }}>{langRows.filter(r => r.xp > 0).length}</p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">Languages</p>
          </div>
        </div>

        {/* Per-language XP rings */}
        <div>
          <h2 className="font-black text-base mb-4">Language Progress</h2>
          <div className="flex flex-col gap-3">
            {LANGUAGES.map(lang => {
              const row = langRows.find(r => r.languageCode === lang.code);
              const xp = row?.xp ?? 0;
              const { percent, label, xpToNext } = getLevelProgress(xp);
              return (
                <div
                  key={lang.code}
                  className="flex items-center gap-4 p-4 rounded-2xl cursor-pointer hover:scale-[1.01] transition-all"
                  style={{ background: `${lang.color}10`, border: `1px solid ${lang.color}25` }}
                  onClick={() => navigate(`/learn/${lang.code}`)}
                >
                  <span className="text-3xl">{lang.flag}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-black text-sm" style={{ color: lang.color }}>{lang.name}</span>
                      <span className="text-xs font-bold text-[var(--color-text-muted)]">{label}</span>
                    </div>
                    <div className="w-full h-2 rounded-full" style={{ background: `${lang.color}20` }}>
                      <div className="h-2 rounded-full transition-all"
                        style={{ width: `${percent}%`, background: lang.color }} />
                    </div>
                    <p className="text-xs text-[var(--color-text-muted)] mt-1">
                      {xp} XP {xpToNext > 0 ? `· ${xpToNext} to next level` : "· Max Level!"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges */}
        <div>
          <h2 className="font-black text-base mb-4">
            Badges {badges.filter(b => b.earnedAt).length > 0 && (
              <span className="text-sm font-bold text-[var(--color-text-muted)]">
                ({badges.filter(b => b.earnedAt).length}/{badges.length} earned)
              </span>
            )}
          </h2>
          <BadgeGrid badges={badges} />
        </div>
      </div>
    </div>
  );
}
