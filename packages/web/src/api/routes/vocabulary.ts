import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and } from "drizzle-orm";

export const vocabulary = new Hono()
  .get("/", async (c) => {
    const languageCode = c.req.query("languageCode");
    const category = c.req.query("category");
    const limit = Math.min(parseInt(c.req.query("limit") ?? "20"), 50);

    if (!languageCode) return c.json({ error: "languageCode required" }, 400);

    const words = await db
      .select()
      .from(schema.vocabulary)
      .where(
        category && category !== "all"
          ? and(eq(schema.vocabulary.languageCode, languageCode), eq(schema.vocabulary.category, category))
          : eq(schema.vocabulary.languageCode, languageCode)
      )
      .limit(limit);

    return c.json({ words, total: words.length }, 200);
  })
  .get("/languages", (c) => {
    const languages = [
      { code: "hi-IN", name: "Hindi",     emoji: "🇮🇳", color: "#FF6B35", nativeName: "हिंदी" },
      { code: "ta-IN", name: "Tamil",     emoji: "🌺",   color: "#22D3EE", nativeName: "தமிழ்" },
      { code: "te-IN", name: "Telugu",    emoji: "⭐",   color: "#FBBF24", nativeName: "తెలుగు" },
      { code: "kn-IN", name: "Kannada",   emoji: "🐘",   color: "#F472B6", nativeName: "ಕನ್ನಡ" },
      { code: "bn-IN", name: "Bengali",   emoji: "🌸",   color: "#4ADE80", nativeName: "বাংলা" },
      { code: "ml-IN", name: "Malayalam", emoji: "🌴",   color: "#2DD4BF", nativeName: "മലയാളം" },
      { code: "mr-IN", name: "Marathi",   emoji: "🦁",   color: "#FB923C", nativeName: "मराठी" },
      { code: "gu-IN", name: "Gujarati",  emoji: "🎪",   color: "#A78BFA", nativeName: "ગુજરાતી" },
      { code: "pa-IN", name: "Punjabi",   emoji: "🌾",   color: "#F9A8D4", nativeName: "ਪੰਜਾਬੀ" },
      { code: "sa-IN", name: "Sanskrit",  emoji: "📜",   color: "#6EE7B7", nativeName: "संस्कृतम्" },
    ];
    return c.json({ languages }, 200);
  })
  .get("/:lang", async (c) => {
    const lang = c.req.param("lang");
    const category = c.req.query("category");
    const limit = Math.min(parseInt(c.req.query("limit") ?? "20"), 50);

    const words = await db
      .select()
      .from(schema.vocabulary)
      .where(
        category && category !== "all"
          ? and(eq(schema.vocabulary.languageCode, lang), eq(schema.vocabulary.category, category))
          : eq(schema.vocabulary.languageCode, lang)
      )
      .limit(limit);

    return c.json({ words, total: words.length }, 200);
  });
