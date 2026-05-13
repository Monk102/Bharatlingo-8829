import { useLocation } from "wouter";
import { LANGUAGES } from "../components/LanguageCard";

export default function Landing() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-[var(--color-bg)] overflow-x-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🗣️</span>
          <span className="text-xl font-black gradient-text">LinguaXP</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/auth")}
            className="px-4 py-2 rounded-xl font-bold text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
          >
            Log in
          </button>
          <button
            onClick={() => navigate("/auth?tab=register")}
            className="px-4 py-2 rounded-xl font-bold text-sm btn-glow"
            style={{ background: "var(--color-primary)", color: "#fff" }}
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center text-center gap-6 px-6 pt-16 pb-20 max-w-3xl mx-auto">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold"
          style={{ background: "rgba(108,99,255,0.15)", color: "var(--color-primary)", border: "1px solid rgba(108,99,255,0.3)" }}>
          🎮 Gamified Language Learning for India
        </div>

        <h1 className="text-5xl sm:text-6xl font-black leading-tight">
          Learn Indian languages{" "}
          <span className="gradient-text">the fun way</span>
        </h1>

        <p className="text-lg text-[var(--color-text-muted)] max-w-xl leading-relaxed">
          Flashcards, voice practice, XP points, streaks & leaderboards.
          Master Hindi, Tamil, Telugu and 7 more languages — one session at a time.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
          <button
            onClick={() => navigate("/auth?tab=register")}
            className="flex-1 py-4 rounded-2xl font-black text-lg btn-glow"
            style={{ background: "linear-gradient(135deg, #6C63FF, #22D3EE)", color: "#fff" }}
          >
            Start for Free
          </button>
          <button
            onClick={() => navigate("/auth")}
            className="flex-1 py-4 rounded-2xl font-bold text-base"
            style={{ background: "var(--color-surface)", color: "var(--color-text)", border: "1px solid var(--color-border)" }}
          >
            I have an account
          </button>
        </div>
      </section>

      {/* Language grid */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-black text-center mb-8">
          10 Languages. <span className="gradient-text">One Platform.</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {LANGUAGES.map((lang) => (
            <div
              key={lang.code}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl cursor-pointer hover:scale-105 transition-all"
              style={{ background: `${lang.color}15`, border: `1px solid ${lang.color}33` }}
              onClick={() => navigate("/auth?tab=register")}
            >
              <span className="text-3xl">{lang.flag}</span>
              <span className="text-sm font-bold" style={{ color: lang.color }}>{lang.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 pb-20 grid sm:grid-cols-3 gap-6">
        {[
          { icon: "🃏", title: "Smart Flashcards", desc: "Learn words both ways — translate from English or your target language." },
          { icon: "🎤", title: "Voice Practice", desc: "Speak words aloud. Sarvam AI checks your pronunciation instantly." },
          { icon: "🏆", title: "XP & Leaderboard", desc: "Earn XP, climb levels, and compete weekly with other learners." },
        ].map(f => (
          <div key={f.title} className="p-6 rounded-2xl glass-card">
            <div className="text-4xl mb-3">{f.icon}</div>
            <h3 className="font-black text-lg mb-2">{f.title}</h3>
            <p className="text-[var(--color-text-muted)] text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className="max-w-2xl mx-auto px-6 pb-24 text-center">
        <div className="p-10 rounded-3xl"
          style={{ background: "linear-gradient(135deg, rgba(108,99,255,0.2), rgba(34,211,238,0.1))", border: "1px solid rgba(108,99,255,0.3)" }}>
          <h2 className="text-3xl font-black mb-3">Ready to start your streak? 🔥</h2>
          <p className="text-[var(--color-text-muted)] mb-6">Join thousands learning Indian languages every day.</p>
          <button
            onClick={() => navigate("/auth?tab=register")}
            className="px-8 py-4 rounded-2xl font-black text-lg btn-glow"
            style={{ background: "linear-gradient(135deg, #6C63FF, #22D3EE)", color: "#fff" }}
          >
            Create Free Account
          </button>
        </div>
      </section>
    </div>
  );
}
