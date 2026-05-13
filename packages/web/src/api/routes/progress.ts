import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

const LEVEL_THRESHOLDS = [
  { level: "Legend", xp: 5000 },
  { level: "Master", xp: 2000 },
  { level: "Fluent", xp: 800 },
  { level: "Learner", xp: 200 },
  { level: "Beginner", xp: 0 },
];

function getLevel(xp: number) {
  for (const t of LEVEL_THRESHOLDS) {
    if (xp >= t.xp) return t.level;
  }
  return "Beginner";
}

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

export const progress = new Hono()
  .use("*", authMiddleware)
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const rows = await db.select().from(schema.userProgress)
      .where(eq(schema.userProgress.userId, user.id));

    const mapped = rows.map(r => ({
      languageCode: r.languageCode,
      xp: r.xp,
      streak: r.streakCount,
      level: r.level,
      wordsMastered: r.wordsMastered,
      sessionsCompleted: r.sessionsCompleted,
      lastStudied: r.lastActivityDate,
    }));

    return c.json({ progress: mapped }, 200);
  });
