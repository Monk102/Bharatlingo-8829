import { useState, useRef } from "react";
import { Mic, MicOff, Loader } from "lucide-react";
import { api } from "../lib/api";

interface MicButtonProps {
  languageCode: string;
  expectedWord: string;
  onResult: (transcript: string, isCorrect: boolean) => void;
}

export function MicButton({ languageCode, expectedWord, onResult }: MicButtonProps) {
  const [state, setState] = useState<"idle" | "recording" | "processing">("idle");
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/ogg";
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        setState("processing");
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const file = new File([blob], "recording.webm", { type: mimeType });
        const form = new FormData();
        form.append("file", file);
        form.append("language_code", languageCode);

        try {
          const res = await fetch("/api/sarvam/stt", {
            method: "POST",
            body: form,
          });
          const data = await res.json() as { transcript?: string; error?: string };
          if (data.transcript) {
            const clean = data.transcript.trim().toLowerCase();
            const expected = expectedWord.trim().toLowerCase();
            const isCorrect = clean.includes(expected) || expected.includes(clean);
            onResult(data.transcript, isCorrect);
          } else {
            setError("Could not understand. Try again.");
            onResult("", false);
          }
        } catch {
          setError("Error processing audio.");
          onResult("", false);
        }
        setState("idle");
      };

      recorder.start();
      setState("recording");

      // Auto-stop after 5 seconds
      setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 5000);
    } catch {
      setError("Mic access denied.");
      setState("idle");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={state === "recording" ? stopRecording : startRecording}
        disabled={state === "processing"}
        className="w-16 h-16 rounded-full flex items-center justify-center transition-all font-bold text-white"
        style={{
          background: state === "recording"
            ? "linear-gradient(135deg, #F87171, #FB923C)"
            : state === "processing"
            ? "rgba(46,49,84,0.5)"
            : "linear-gradient(135deg, #6C63FF, #22D3EE)",
          boxShadow: state === "recording" ? "0 0 24px rgba(248,113,113,0.5)" : "0 0 16px rgba(108,99,255,0.4)",
          transform: state === "recording" ? "scale(1.1)" : "scale(1)",
          animation: state === "recording" ? "pulse-glow 1s ease-in-out infinite" : undefined,
        }}>
        {state === "processing" ? (
          <Loader size={24} className="animate-spin" />
        ) : state === "recording" ? (
          <MicOff size={24} />
        ) : (
          <Mic size={24} />
        )}
      </button>
      <p className="text-xs text-[var(--color-text-muted)]">
        {state === "idle" && "Tap to speak"}
        {state === "recording" && "🔴 Listening... (tap to stop)"}
        {state === "processing" && "Processing..."}
      </p>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
