import { useState } from "react";
import { Volume2, Loader } from "lucide-react";

interface AudioButtonProps {
  text: string;
  languageCode: string;
  size?: "sm" | "md";
  color?: string;
}

export function AudioButton({ text, languageCode, size = "md", color = "#6C63FF" }: AudioButtonProps) {
  const [loading, setLoading] = useState(false);

  async function play() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/sarvam/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, languageCode }),
      });
      const data = await res.json() as { audios?: string[]; error?: string };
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
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  const sz = size === "sm" ? { btn: "w-8 h-8", icon: 14 } : { btn: "w-10 h-10", icon: 18 };

  return (
    <button
      onClick={play}
      disabled={loading}
      className={`${sz.btn} rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95`}
      style={{
        background: `${color}22`,
        border: `1px solid ${color}44`,
        color,
      }}
      title="Listen"
    >
      {loading ? (
        <Loader size={sz.icon} className="animate-spin" />
      ) : (
        <Volume2 size={sz.icon} />
      )}
    </button>
  );
}
