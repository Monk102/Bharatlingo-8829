import { useEffect, useState, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { authClient } from "../lib/auth";
import { FlashCard } from "../components/FlashCard";
import { MicButton } from "../components/MicButton";
import { AudioButton } from "../components/AudioButton";
import { SessionResult } from "../components/SessionResult";
import { LANGUAGES } from "../components/LanguageCard";

interface Word {
  id: number;
  word: string;
  translation: string;
  transliteration?: string | null;
  category: string;
  languageCode: string;
}

export default function Session() {
  const { lang } = useParams<{ lang: string }>();
  const [, navigate] = useLocation();
  const language = LANGUAGES.find(l => l.code === lang);

  const searchParams = new URLSearchParams(window.location.search);
  const mode = (searchParams.get("mode") ?? "flashcard") as "flashcard" | "voice" | "listen";
  const direction = (searchParams.get("direction") ?? "en_to_lang") as "en_to_lang" | "lang_to_en";
  const category = searchParams.get("category") ?? "all";

  const [words, setWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [audioLoading, setAudioLoading] = useState(false);
  const [streak, setStreak] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [micResult, setMicResult] = useState<{ transcript: string; isCorrect: boolean } | null>(null);
  const sessionSavedRef = useRef(false);

  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      if (!data?.session) navigate("/auth");
    });
  }, []);

  useEffect(() => {
    if (!lang) return;
    const params = new URLSearchParams({ languageCode: lang, ...(category !== "all" ? { category } : {}), limit: "15" });
    fetch(`/api/vocabulary?${params}`)
      .then(r => r.json())
      .then(d => {
        const ws: Word[] = d.words ?? [];
        // shuffle
        const shuffled = [...ws].sort(() => Math.random() - 0.5);
        setWords(shuffled.slice(0, 15));
        setLoading(false);
      });
    fetch("/api/progress").then(r => r.json()).then(d => {
      const global = (d.progress ?? []).find((p: any) => p.languageCode === "all");
      setStreak(global?.streak ?? 0);
    });
  }, [lang, category]);

  const currentWord = words[currentIndex];

  async function handleCorrect() {
    const newCorrect = correct + 1;
    setCorrect(newCorrect);
    await advance(newCorrect, true);
  }

  async function handleSkip() {
    await advance(correct, false);
  }

  async function advance(currentCorrect: number, wasCorrect: boolean) {
    const isLast = currentIndex + 1 >= words.length;
    if (isLast) {
      // Save session
      if (!sessionSavedRef.current) {
        sessionSavedRef.current = true;
        try {
          const res = await fetch("/api/sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              languageCode: lang,
              mode,
              totalCards: words.length,
              correctCards: currentCorrect,
              durationSeconds: 60,
            }),
          });
          const d = await res.json() as { xpEarned?: number };
          setXpEarned(d.xpEarned ?? 0);
        } catch {}
      }
      setDone(true);
    } else {
      setCurrentIndex(i => i + 1);
      setMicResult(null);
    }
  }

  async function handleAudio(text: string, langCode: string) {
    setAudioLoading(true);
    try {
      const res = await fetch("/api/sarvam/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, languageCode: langCode }),
      });
      const data = await res.json() as { audios?: string[] };
      if (data.audios?.[0]) {
        const binary = atob(data.audios[0]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const blob = new Blob([bytes], { type: "audio/wav" });
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.onended = () => URL.revokeObjectURL(url);
        await audio.play();
      }
    } catch {}
    setAudioLoading(false);
  }

  if (!language) return null;
  const { color, name, flag } = language;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]">
        <div className="flex flex-col items-center gap-3">
          <span className="text-5xl">{flag}</span>
          <p className="text-[var(--color-text-muted)]">Loading {name} words...</p>
        </div>
      </div>
    );
  }

  if (!words.length) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]">
        <div className="text-center px-6">
          <p className="text-4xl mb-3">📭</p>
          <p className="font-bold text-lg">No words found</p>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">Try a different category or run the seed script.</p>
          <button onClick={() => navigate(`/learn/${lang}`)} className="mt-5 font-bold" style={{ color }}>← Back</button>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <SessionResult
          correct={correct}
          total={words.length}
          xpEarned={xpEarned}
          streakDays={streak}
          languageCode={lang!}
          langName={name}
          langColor={color}
          onRestart={() => {
            setCurrentIndex(0);
            setCorrect(0);
            setDone(false);
            setXpEarned(0);
            sessionSavedRef.current = false;
            setWords(ws => [...ws].sort(() => Math.random() - 0.5));
          }}
        />
      </div>
    );
  }

  const progress = Math.round(((currentIndex) / words.length) * 100);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 px-5 py-4 border-b"
        style={{ borderColor: "var(--color-border)" }}>
        <button
          onClick={() => navigate(`/learn/${lang}`)}
          className="w-9 h-9 rounded-xl flex items-center justify-center font-bold"
          style={{ background: "var(--color-surface2)", color: "var(--color-text-muted)" }}
        >
          ←
        </button>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-bold" style={{ color }}>
              {flag} {name} — {mode === "flashcard" ? "Flashcards" : mode === "voice" ? "Speak" : "Listen"}
            </span>
            <span className="text-sm font-bold text-[var(--color-text-muted)]">
              {currentIndex + 1}/{words.length}
            </span>
          </div>
          <div className="w-full h-2 rounded-full" style={{ background: "var(--color-surface2)" }}>
            <div className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: color }} />
          </div>
        </div>
      </div>

      {/* Session body */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-8 max-w-lg mx-auto w-full">
        {mode === "flashcard" && (
          <FlashCard
            word={currentWord}
            direction={direction}
            onCorrect={handleCorrect}
            onSkip={handleSkip}
            onAudio={handleAudio}
            isAudioLoading={audioLoading}
            langColor={color}
            langName={name}
          />
        )}

        {mode === "voice" && (
          <div className="flex flex-col items-center gap-6 w-full">
            {/* Show the word to pronounce */}
            <div className="w-full max-w-md p-8 rounded-2xl text-center flex flex-col items-center gap-3"
              style={{ background: `${color}18`, border: `2px solid ${color}44` }}>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-text-muted)]">Say this word</p>
              <p className="text-4xl font-black" style={{ color }}>{currentWord.word}</p>
              {currentWord.transliteration && (
                <p className="text-base text-[var(--color-text-muted)] italic">{currentWord.transliteration}</p>
              )}
              <p className="text-sm text-[var(--color-text-muted)]">({currentWord.translation})</p>
              <AudioButton text={currentWord.word} languageCode={lang!} color={color} />
            </div>

            {micResult && (
              <div className="w-full max-w-md p-4 rounded-2xl text-center"
                style={{
                  background: micResult.isCorrect ? "rgba(74,222,128,0.1)" : "rgba(248,113,113,0.1)",
                  border: `1px solid ${micResult.isCorrect ? "rgba(74,222,128,0.3)" : "rgba(248,113,113,0.3)"}`,
                }}>
                <p className="font-black text-lg">{micResult.isCorrect ? "✅ Correct!" : "❌ Not quite"}</p>
                <p className="text-sm text-[var(--color-text-muted)] mt-1">Heard: "{micResult.transcript}"</p>
                <div className="flex gap-3 mt-3">
                  {!micResult.isCorrect && (
                    <button onClick={handleSkip}
                      className="flex-1 py-2 rounded-xl font-bold text-sm"
                      style={{ background: "rgba(248,113,113,0.15)", color: "#F87171" }}>
                      Skip
                    </button>
                  )}
                  <button onClick={micResult.isCorrect ? handleCorrect : handleSkip}
                    className="flex-1 py-2 rounded-xl font-bold text-sm"
                    style={{ background: micResult.isCorrect ? "rgba(74,222,128,0.15)" : "rgba(108,99,255,0.15)", color: micResult.isCorrect ? "#4ADE80" : "#6C63FF" }}>
                    {micResult.isCorrect ? "Next →" : "Try Next"}
                  </button>
                </div>
              </div>
            )}

            {!micResult && (
              <MicButton
                languageCode={lang!}
                expectedWord={currentWord.word}
                onResult={(transcript, isCorrect) => {
                  setMicResult({ transcript, isCorrect });
                  if (isCorrect) setCorrect(c => c + 1);
                }}
              />
            )}
          </div>
        )}

        {mode === "listen" && (
          <div className="flex flex-col items-center gap-6 w-full">
            <div className="w-full max-w-md p-8 rounded-2xl text-center flex flex-col items-center gap-4"
              style={{ background: `${color}18`, border: `2px solid ${color}44` }}>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-text-muted)]">Listen and confirm</p>
              <AudioButton text={currentWord.word} languageCode={lang!} color={color} size="md" />
              <p className="text-2xl font-black" style={{ color }}>{currentWord.word}</p>
              <p className="text-base text-[var(--color-text-muted)]">{currentWord.transliteration}</p>
            </div>
            <div className="w-full max-w-md p-5 rounded-2xl"
              style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
              <p className="text-sm font-bold text-[var(--color-text-muted)] mb-3">What does this mean?</p>
              <p className="text-2xl font-black text-center">{currentWord.translation}</p>
            </div>
            <div className="flex gap-3 w-full max-w-md">
              <button onClick={handleSkip}
                className="flex-1 py-3 rounded-2xl font-bold"
                style={{ background: "rgba(248,113,113,0.15)", color: "#F87171", border: "2px solid rgba(248,113,113,0.3)" }}>
                ✗ Missed it
              </button>
              <button onClick={handleCorrect}
                className="flex-1 py-3 rounded-2xl font-bold"
                style={{ background: "rgba(74,222,128,0.15)", color: "#4ADE80", border: "2px solid rgba(74,222,128,0.3)" }}>
                ✓ Got it!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
