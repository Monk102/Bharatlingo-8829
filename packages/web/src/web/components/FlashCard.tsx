import { useState, useEffect } from "react";
import { Volume2 } from "lucide-react";

interface VocabWord {
  id: number;
  word: string;
  translation: string;
  transliteration?: string | null;
  category: string;
  languageCode: string;
}

interface FlashCardProps {
  word: VocabWord;
  direction: "en_to_lang" | "lang_to_en";
  onCorrect: () => void;
  onSkip: () => void;
  onAudio: (text: string, lang: string) => void;
  isAudioLoading?: boolean;
  langColor?: string;
  langName?: string;
}

export function FlashCard({ word, direction, onCorrect, onSkip, onAudio, isAudioLoading, langColor = "#6C63FF", langName }: FlashCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");

  useEffect(() => {
    setFlipped(false);
    setStatus("idle");
  }, [word.id]);

  const front = direction === "en_to_lang" ? word.translation : word.word;
  const back = direction === "en_to_lang" ? word.word : word.translation;
  const audioText = direction === "en_to_lang" ? word.word : word.word;

  function handleCorrect() {
    setStatus("correct");
    setTimeout(() => {
      onCorrect();
    }, 500);
  }

  function handleSkip() {
    setStatus("wrong");
    setTimeout(() => {
      onSkip();
    }, 500);
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Category badge */}
      <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
        style={{ background: `${langColor}22`, color: langColor, border: `1px solid ${langColor}44` }}>
        {word.category}
      </span>

      {/* Card */}
      <div
        className={`card-flip-container w-full max-w-md h-64 cursor-pointer select-none ${status === "correct" ? "animate-bounce-in" : status === "wrong" ? "animate-shake" : ""}`}
        onClick={() => setFlipped(f => !f)}
      >
        <div className={`card-flip-inner ${flipped ? "flipped" : ""}`} style={{ height: "256px" }}>
          {/* Front */}
          <div className="card-face flex flex-col items-center justify-center gap-3 p-8"
            style={{
              background: `linear-gradient(135deg, ${langColor}22, ${langColor}11)`,
              border: `2px solid ${langColor}44`,
            }}>
            {status === "correct" && (
              <div className="absolute inset-0 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(74, 222, 128, 0.15)", border: "2px solid #4ADE80" }}>
                <span className="text-6xl">✓</span>
              </div>
            )}
            {status === "wrong" && (
              <div className="absolute inset-0 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(248, 113, 113, 0.15)", border: "2px solid #F87171" }}>
                <span className="text-6xl">✗</span>
              </div>
            )}
            <p className="text-sm text-[var(--color-text-muted)] font-semibold uppercase tracking-wider">
              {direction === "en_to_lang" ? "English" : langName || "Translate"}
            </p>
            <p className="text-3xl font-black text-center" style={{ color: "var(--color-text)" }}>{front}</p>
            <p className="text-xs text-[var(--color-text-muted)]">Tap to reveal</p>
          </div>

          {/* Back */}
          <div className="card-face card-face-back flex flex-col items-center justify-center gap-3 p-8"
            style={{
              background: `linear-gradient(135deg, ${langColor}33, ${langColor}22)`,
              border: `2px solid ${langColor}66`,
            }}>
            <p className="text-sm text-[var(--color-text-muted)] font-semibold uppercase tracking-wider">
              {direction === "en_to_lang" ? (langName || "Answer") : "English"}
            </p>
            <p className="text-3xl font-black text-center" style={{ color: langColor }}>{back}</p>
            {direction === "en_to_lang" && word.transliteration && (
              <p className="text-base text-[var(--color-text-muted)] italic">{word.transliteration}</p>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onAudio(audioText, word.languageCode); }}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all"
              style={{ background: `${langColor}22`, color: langColor, border: `1px solid ${langColor}44` }}
              disabled={isAudioLoading}
            >
              <Volume2 size={16} className={isAudioLoading ? "animate-spin" : ""} />
              {isAudioLoading ? "Loading..." : "Listen"}
            </button>
          </div>
        </div>
      </div>

      {/* Action buttons — only shown when flipped */}
      {flipped && status === "idle" && (
        <div className="flex gap-4 w-full max-w-md animate-slide-up">
          <button
            onClick={handleSkip}
            className="flex-1 py-3 rounded-2xl font-bold text-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: "rgba(248,113,113,0.15)", color: "#F87171", border: "2px solid rgba(248,113,113,0.3)" }}>
            ✗ Skip
          </button>
          <button
            onClick={handleCorrect}
            className="flex-1 py-3 rounded-2xl font-bold text-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: "rgba(74,222,128,0.15)", color: "#4ADE80", border: "2px solid rgba(74,222,128,0.3)" }}>
            ✓ Got it!
          </button>
        </div>
      )}

      {!flipped && (
        <p className="text-[var(--color-text-muted)] text-sm">Tap the card to flip it</p>
      )}
    </div>
  );
}
