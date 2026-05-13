import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { authClient } from "../lib/auth";
import { LANGUAGES } from "../components/LanguageCard";

const CATEGORIES = ["all", "greetings", "numbers", "food", "colors", "animals", "family", "travel", "body"];
const MODES = [
  { id: "flashcard", label: "Flashcards", icon: "🃏", desc: "Flip cards, test yourself" },
  { id: "voice",     label: "Speak",      icon: "🎤", desc: "Say words aloud" },
  { id: "listen",    label: "Listen",     icon: "👂", desc: "Hear & match translations" },
];
const DIRECTIONS = [
  { id: "en_to_lang", label: "English → Native" },
  { id: "lang_to_en", label: "Native → English" },
];

export default function Learn() {
  const { lang } = useParams<{ lang: string }>();
  const [, navigate] = useLocation();
  const [mode, setMode] = useState("flashcard");
  const [direction, setDirection] = useState("en_to_lang");
  const [category, setCategory] = useState("all");
  const [wordCount, setWordCount] = useState(0);

  const language = LANGUAGES.find(l => l.code === lang);

  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      if (!data?.session) navigate("/auth");
    });
  }, []);

  useEffect(() => {
    if (!lang) return;
    const params = new URLSearchParams({ languageCode: lang, ...(category !== "all" ? { category } : {}) });
    fetch(`/api/vocabulary?${params}`).then(r => r.json()).then(d => {
      setWordCount(d.words?.length ?? 0);
    });
  }, [lang, category]);

  if (!language) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]">
        <div className="text-center">
          <p className="text-4xl mb-3">😕</p>
          <p className="font-bold text-lg">Language not found</p>
          <button onClick={() => navigate("/dashboard")} className="mt-4 text-[var(--color-primary)] font-bold">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { color, flag, name } = language;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 px-5 py-4 border-b"
        style={{ background: "rgba(15,17,23,0.9)", backdropFilter: "blur(12px)", borderColor: "var(--color-border)" }}>
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-lg"
            style={{ background: "var(--color-surface2)", color: "var(--color-text-muted)" }}
          >
            ←
          </button>
          <span className="text-3xl">{flag}</span>
          <div>
            <h1 className="font-black text-xl" style={{ color }}>{name}</h1>
            <p className="text-xs text-[var(--color-text-muted)]">{wordCount} words available</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-5 pt-6 flex flex-col gap-6">
        {/* Mode selector */}
        <div>
          <h2 className="font-black text-base mb-3 text-[var(--color-text-muted)] uppercase tracking-wider text-sm">Practice Mode</h2>
          <div className="grid grid-cols-3 gap-3">
            {MODES.map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl transition-all hover:scale-105 active:scale-95"
                style={{
                  background: mode === m.id ? `${color}20` : "var(--color-surface)",
                  border: mode === m.id ? `2px solid ${color}` : "2px solid transparent",
                }}
              >
                <span className="text-3xl">{m.icon}</span>
                <span className="text-sm font-black" style={{ color: mode === m.id ? color : "var(--color-text)" }}>
                  {m.label}
                </span>
                <span className="text-[10px] text-[var(--color-text-muted)] text-center">{m.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Direction */}
        <div>
          <h2 className="font-black text-sm mb-3 text-[var(--color-text-muted)] uppercase tracking-wider">Direction</h2>
          <div className="flex gap-3">
            {DIRECTIONS.map(d => (
              <button
                key={d.id}
                onClick={() => setDirection(d.id)}
                className="flex-1 py-3 rounded-2xl font-bold text-sm transition-all"
                style={{
                  background: direction === d.id ? `${color}20` : "var(--color-surface)",
                  border: direction === d.id ? `2px solid ${color}` : "2px solid transparent",
                  color: direction === d.id ? color : "var(--color-text-muted)",
                }}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category */}
        <div>
          <h2 className="font-black text-sm mb-3 text-[var(--color-text-muted)] uppercase tracking-wider">Category</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className="px-3 py-1.5 rounded-xl font-bold text-xs capitalize transition-all"
                style={{
                  background: category === cat ? color : "var(--color-surface2)",
                  color: category === cat ? "#fff" : "var(--color-text-muted)",
                  border: `1px solid ${category === cat ? color : "var(--color-border)"}`,
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Start button */}
        <button
          onClick={() => navigate(`/session/${lang}?mode=${mode}&direction=${direction}&category=${category}`)}
          className="w-full py-5 rounded-2xl font-black text-xl btn-glow mt-2"
          style={{ background: `linear-gradient(135deg, ${color}, ${color}88)`, color: "#fff" }}
        >
          Start Session →
        </button>
      </div>
    </div>
  );
}
