import { useLocation } from "wouter";

export interface Language {
  code: string;
  name: string;
  flag: string;
  color: string;
  xp?: number;
  level?: string;
}

export const LANGUAGES: Language[] = [
  { code: "hi-IN", name: "Hindi",     flag: "🇮🇳", color: "#FF6B35" },
  { code: "ta-IN", name: "Tamil",     flag: "🌺", color: "#22D3EE" },
  { code: "te-IN", name: "Telugu",    flag: "⭐", color: "#FBBF24" },
  { code: "kn-IN", name: "Kannada",   flag: "🐘", color: "#F472B6" },
  { code: "bn-IN", name: "Bengali",   flag: "🌸", color: "#4ADE80" },
  { code: "ml-IN", name: "Malayalam", flag: "🌴", color: "#2DD4BF" },
  { code: "mr-IN", name: "Marathi",   flag: "🦁", color: "#FB923C" },
  { code: "gu-IN", name: "Gujarati",  flag: "🎪", color: "#A78BFA" },
  { code: "pa-IN", name: "Punjabi",   flag: "🌾", color: "#F9A8D4" },
  { code: "sa-IN", name: "Sanskrit",  flag: "📜", color: "#6EE7B7" },
];

interface LanguageCardProps {
  language: Language;
  xp?: number;
  level?: string;
  onClick?: () => void;
  size?: "sm" | "md";
}

const LEVEL_THRESHOLDS = [
  { name: "Beginner", min: 0 },
  { name: "Learner", min: 200 },
  { name: "Fluent", min: 800 },
  { name: "Master", min: 2000 },
  { name: "Legend", min: 5000 },
];

function getLevel(xp: number) {
  const lvl = [...LEVEL_THRESHOLDS].reverse().find(l => xp >= l.min);
  return lvl?.name ?? "Beginner";
}

function getLevelProgress(xp: number) {
  const idx = LEVEL_THRESHOLDS.findIndex(l => xp < l.min) - 1;
  const safeIdx = idx < 0 ? LEVEL_THRESHOLDS.length - 1 : idx;
  const current = LEVEL_THRESHOLDS[safeIdx];
  const next = LEVEL_THRESHOLDS[safeIdx + 1];
  if (!next) return 100;
  return Math.round(((xp - current.min) / (next.min - current.min)) * 100);
}

export function LanguageCard({ language, xp = 0, level, onClick, size = "md" }: LanguageCardProps) {
  const [, navigate] = useLocation();
  const lvlName = level ?? getLevel(xp);
  const progress = getLevelProgress(xp);
  const { color } = language;

  function handleClick() {
    if (onClick) onClick();
    else navigate(`/learn/${language.code}`);
  }

  if (size === "sm") {
    return (
      <button
        onClick={handleClick}
        className="flex items-center gap-3 px-4 py-3 rounded-2xl transition-all hover:scale-105 active:scale-95 text-left w-full"
        style={{ background: `${color}15`, border: `1px solid ${color}33` }}
      >
        <span className="text-2xl">{language.flag}</span>
        <div>
          <p className="font-bold text-sm" style={{ color }}>{language.name}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{xp} XP · {lvlName}</p>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className="flex flex-col gap-3 p-5 rounded-2xl transition-all hover:scale-105 active:scale-95 text-left w-full group"
      style={{
        background: `linear-gradient(135deg, ${color}18, ${color}08)`,
        border: `1px solid ${color}33`,
      }}
    >
      <div className="flex items-start justify-between">
        <span className="text-4xl">{language.flag}</span>
        <span className="text-xs font-bold px-2 py-1 rounded-full"
          style={{ background: `${color}22`, color }}>
          {lvlName}
        </span>
      </div>
      <div>
        <p className="font-black text-lg" style={{ color }}>{language.name}</p>
        <p className="text-xs text-[var(--color-text-muted)] mt-1">{xp} XP</p>
      </div>
      {/* Progress bar */}
      <div className="w-full h-1.5 rounded-full" style={{ background: `${color}22` }}>
        <div
          className="h-1.5 rounded-full transition-all"
          style={{ width: `${progress}%`, background: color }}
        />
      </div>
    </button>
  );
}
