import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

const BADGE_DEFS = [
  { key: "first_word",    name: "First Word",         description: "Learned your first word!",    icon: "🌱" },
  { key: "first_perfect", name: "Perfect Session",    description: "Got a perfect score!",         icon: "⭐" },
  { key: "streak_3",      name: "3-Day Streak",       description: "3 days in a row!",             icon: "🔥" },
  { key: "streak_7",      name: "Week Warrior",       description: "7-day streak!",                icon: "🏆" },
  { key: "streak_30",     name: "Monthly Master",     description: "30-day streak!",               icon: "👑" },
  { key: "words_10",      name: "Word Collector",     description: "Mastered 10 words!",           icon: "📚" },
  { key: "words_50",      name: "Vocabulary Builder", description: "Mastered 50 words!",           icon: "🎯" },
  { key: "words_100",     name: "Word Master",        description: "Mastered 100 words!",          icon: "🌟" },
  { key: "sessions_5",    name: "Dedicated Learner",  description: "Completed 5 sessions!",        icon: "💪" },
  { key: "sessions_25",   name: "Language Champion",  description: "Completed 25 sessions!",       icon: "🚀" },
];

export const badges = new Hono()
  .use("*", authMiddleware)
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const earnedRows = await db.select().from(schema.badges)
      .where(eq(schema.badges.userId, user.id));

    const earnedMap = new Map(earnedRows.map(r => [r.badgeKey, r.earnedAt]));

    const result = BADGE_DEFS.map((def, i) => ({
      id: i + 1,
      name: def.name,
      description: def.description,
      icon: def.icon,
      earnedAt: earnedMap.has(def.key) ? earnedMap.get(def.key) : null,
    }));

    return c.json({ badges: result }, 200);
  });
