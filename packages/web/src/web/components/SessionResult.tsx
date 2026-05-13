import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

interface SessionResultProps {
  correct: number;
  total: number;
  xpEarned: number;
  streakDays: number;
  languageCode: string;
  langName: string;
  langColor: string;
  onRestart: () => void;
}

function Confetti() {
  const colors = ["#6C63FF", "#22D3EE", "#4ADE80", "#FBBF24", "#F472B6", "#FB923C"];
  const pieces = Array.from({ length: 30 }, (_, i) => i);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      {pieces.map((i) => (
        <div
          key={i}
          className="absolute w-2 h-2 rounded-sm"
          style={{
            left: `${Math.random() * 100}%`,
            top: "-20px",
            background: colors[i % colors.length],
            animation: `confetti-fall ${1.5 + Math.random() * 2}s ease-in ${Math.random() * 1}s forwards`,
          }}
        />
      ))}
    </div>
  );
}

export function SessionResult({ correct, total, xpEarned, streakDays, languageCode, langName, langColor, onRestart }: SessionResultProps) {
  const [, navigate] = useLocation();
  const isPerfect = correct === total && total > 0;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="flex flex-col items-center gap-6 py-8 px-4 max-w-md mx-auto animate-fade-in">
      {isPerfect && <Confetti />}

      {/* Trophy */}
      <div className="text-7xl" style={{ animation: "bounce-in 0.5s ease" }}>
        {accuracy >= 90 ? "🏆" : accuracy >= 60 ? "🎯" : "📚"}
      </div>

      <div className="text-center">
        <h2 className="text-3xl font-black">
          {isPerfect ? "Perfect!" : accuracy >= 60 ? "Great job!" : "Keep going!"}
        </h2>
        <p className="text-[var(--color-text-muted)] mt-1">
          {langName} session complete
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 w-full">
        <div className="flex flex-col items-center gap-1 p-4 rounded-2xl"
          style={{ background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)" }}>
          <span className="text-2xl font-black text-[#4ADE80]">{correct}/{total}</span>
          <span className="text-xs text-[var(--color-text-muted)]">Correct</span>
        </div>
        <div className="flex flex-col items-center gap-1 p-4 rounded-2xl"
          style={{ background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.2)" }}>
          <span className="text-2xl font-black text-[#6C63FF]">+{xpEarned}</span>
          <span className="text-xs text-[var(--color-text-muted)]">XP</span>
        </div>
        <div className="flex flex-col items-center gap-1 p-4 rounded-2xl"
          style={{ background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.2)" }}>
          <span className="text-2xl font-black text-[#FBBF24]">🔥{streakDays}</span>
          <span className="text-xs text-[var(--color-text-muted)]">Streak</span>
        </div>
      </div>

      {/* Accuracy bar */}
      <div className="w-full">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-[var(--color-text-muted)]">Accuracy</span>
          <span className="font-bold" style={{ color: langColor }}>{accuracy}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-[var(--color-surface2)]">
          <div
            className="h-3 rounded-full transition-all duration-1000"
            style={{ width: `${accuracy}%`, background: langColor }}
          />
        </div>
      </div>

      {isPerfect && (
        <div className="w-full p-3 rounded-2xl text-center text-sm font-bold"
          style={{ background: "rgba(251,191,36,0.1)", color: "#FBBF24", border: "1px solid rgba(251,191,36,0.2)" }}>
          🌟 +50 XP Perfect Session Bonus!
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full">
        <button
          onClick={onRestart}
          className="w-full py-3 rounded-2xl font-black text-lg btn-glow"
          style={{ background: `linear-gradient(135deg, ${langColor}, ${langColor}99)`, color: "#fff" }}
        >
          Practice Again
        </button>
        <button
          onClick={() => navigate(`/learn/${languageCode}`)}
          className="w-full py-3 rounded-2xl font-bold text-base"
          style={{ background: "var(--color-surface2)", color: "var(--color-text)", border: "1px solid var(--color-border)" }}
        >
          Back to {langName}
        </button>
        <button
          onClick={() => navigate("/dashboard")}
          className="w-full py-3 rounded-2xl font-bold text-base"
          style={{ background: "transparent", color: "var(--color-text-muted)" }}
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
