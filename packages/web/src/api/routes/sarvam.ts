import { Hono } from "hono";

const SARVAM_BASE = "https://api.sarvam.ai";

function getSarvamKey(c: any) {
  return process.env.SARVAM_API_KEY || "";
}

export const sarvam = new Hono()
  .post("/tts", async (c) => {
    const body = await c.req.json();
    const { text, languageCode, language_code, speaker = "meera" } = body;
    const langCode = languageCode ?? language_code;
    const res = await fetch(`${SARVAM_BASE}/text-to-speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": getSarvamKey(c),
      },
      body: JSON.stringify({
        inputs: [text],
        target_language_code: langCode,
        speaker,
        model: "bulbul:v3",
        enable_preprocessing: true,
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      return c.json({ error: err }, 500);
    }
    const data = await res.json() as any;
    return c.json({ audios: data.audios ?? [] }, 200);
  })
  .post("/translate", async (c) => {
    const body = await c.req.json();
    const { input, source_language_code, target_language_code, mode = "formal" } = body;
    const res = await fetch(`${SARVAM_BASE}/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": getSarvamKey(c),
      },
      body: JSON.stringify({
        input,
        source_language_code,
        target_language_code,
        model: "mayura:v1",
        mode,
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      return c.json({ error: err }, 500);
    }
    const data = await res.json() as any;
    return c.json({ translated_text: data.translated_text }, 200);
  })
  .post("/stt", async (c) => {
    // Receives multipart form with audio file
    const formData = await c.req.formData();
    const audioFile = formData.get("file") as File | null;
    const languageCode = formData.get("language_code") as string || "hi-IN";

    if (!audioFile) {
      return c.json({ error: "No audio file" }, 400);
    }

    const sarvamForm = new FormData();
    sarvamForm.append("file", audioFile, "recording.webm");
    sarvamForm.append("language_code", languageCode);
    sarvamForm.append("model", "saaras:v2");

    const res = await fetch(`${SARVAM_BASE}/speech-to-text`, {
      method: "POST",
      headers: {
        "api-subscription-key": getSarvamKey(c),
      },
      body: sarvamForm,
    });
    if (!res.ok) {
      const err = await res.text();
      return c.json({ error: err }, 500);
    }
    const data = await res.json() as any;
    return c.json({ transcript: data.transcript }, 200);
  })
  .post("/transliterate", async (c) => {
    const body = await c.req.json();
    const { input, source_language_code, target_language_code = "en-IN" } = body;
    const res = await fetch(`${SARVAM_BASE}/transliterate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": getSarvamKey(c),
      },
      body: JSON.stringify({
        input,
        source_language_code,
        target_language_code,
        numerals_format: "international",
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      return c.json({ error: err }, 500);
    }
    const data = await res.json() as any;
    return c.json({ transliterated: data.transliterated_text }, 200);
  });
