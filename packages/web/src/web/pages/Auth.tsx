import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { authClient } from "../lib/auth";

export default function Auth() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "register") setTab("register");
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      if (data?.session) navigate("/dashboard");
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (tab === "register") {
        const result = await authClient.signUp.email({ email, password, name });
        if (result.error) throw new Error(result.error.message);
        navigate("/dashboard");
      } else {
        const result = await authClient.signIn.email({ email, password });
        if (result.error) throw new Error(result.error.message);
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col items-center justify-center px-4">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-8 cursor-pointer" onClick={() => navigate("/")}>
        <span className="text-3xl">🗣️</span>
        <span className="text-2xl font-black gradient-text">LinguaXP</span>
      </div>

      <div className="w-full max-w-sm">
        {/* Tabs */}
        <div className="flex rounded-2xl p-1 mb-6"
          style={{ background: "var(--color-surface)" }}>
          <button
            onClick={() => setTab("login")}
            className="flex-1 py-2.5 rounded-xl font-bold text-sm transition-all"
            style={tab === "login"
              ? { background: "var(--color-primary)", color: "#fff" }
              : { color: "var(--color-text-muted)" }
            }
          >
            Log In
          </button>
          <button
            onClick={() => setTab("register")}
            className="flex-1 py-2.5 rounded-xl font-bold text-sm transition-all"
            style={tab === "register"
              ? { background: "var(--color-primary)", color: "#fff" }
              : { color: "var(--color-text-muted)" }
            }
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {tab === "register" && (
            <div>
              <label className="block text-sm font-bold mb-1.5 text-[var(--color-text-muted)]">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-3 rounded-xl font-semibold outline-none transition-all"
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-text)",
                }}
                onFocus={e => (e.target.style.borderColor = "var(--color-primary)")}
                onBlur={e => (e.target.style.borderColor = "var(--color-border)")}
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-bold mb-1.5 text-[var(--color-text-muted)]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl font-semibold outline-none transition-all"
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-text)",
              }}
              onFocus={e => (e.target.style.borderColor = "var(--color-primary)")}
              onBlur={e => (e.target.style.borderColor = "var(--color-border)")}
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5 text-[var(--color-text-muted)]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl font-semibold outline-none transition-all"
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-text)",
              }}
              onFocus={e => (e.target.style.borderColor = "var(--color-primary)")}
              onBlur={e => (e.target.style.borderColor = "var(--color-border)")}
            />
          </div>

          {error && (
            <p className="text-sm text-[var(--color-red)] text-center px-3 py-2 rounded-xl"
              style={{ background: "rgba(248,113,113,0.1)" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl font-black text-lg mt-1 btn-glow disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg, #6C63FF, #22D3EE)", color: "#fff" }}
          >
            {loading ? "Please wait..." : tab === "login" ? "Log In" : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--color-text-muted)] mt-6">
          {tab === "login" ? "New here? " : "Already have an account? "}
          <button
            onClick={() => setTab(tab === "login" ? "register" : "login")}
            className="font-bold"
            style={{ color: "var(--color-primary)" }}
          >
            {tab === "login" ? "Sign up free" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
}
