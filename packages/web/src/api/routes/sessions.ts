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

export const sessions = new Hono()
  .use("*", authMiddleware)
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json() as {
      languageCode: string;
      mode?: string;
      direction?: string;
      totalCards: number;
      correctCards: number;
      durationSeconds?: number;
    };

    const { languageCode, mode = "flashcard", direction = "en_to_lang", totalCards, correctCards, durationSeconds = 60 } = body;
    const isPerfect = totalCards > 0 && correctCards === totalCards;
    let xpEarned = correctCards * 10;
    if (isPerfect) xpEarned += 50;
    const today = new Date().toISOString().split("T")[0];

    // Save session record
    await db.insert(schema.flashcardSessions).values({
      userId: user.id,
      languageCode,
      mode,
      direction,
      cardsSeen: totalCards,
      cardsCorrect: correctCards,
      xpEarned,
      durationSeconds,
      isPerfect,
    });

    // Upsert language progress
    const [langProg] = await db.select().from(schema.userProgress)
      .where(and(eq(schema.userProgress.userId, user.id), eq(schema.userProgress.languageCode, languageCode)));

    if (langProg) {
      const newXp = langProg.xp + xpEarned;
      let newStreak = langProg.streakCount;
      if (langProg.lastActivityDate) {
        const last = new Date(langProg.lastActivityDate);
        const todayDate = new Date(today);
        const diffDays = Math.floor((todayDate.getTime() - last.getTime()) / 86400000);
        if (diffDays === 1) newStreak += 1;
        else if (diffDays > 1) newStreak = 1;
      } else {
        newStreak = 1;
      }
      await db.update(schema.userProgress).set({
        xp: newXp,
        wordsMastered: langProg.wordsMastered + correctCards,
        sessionsCompleted: langProg.sessionsCompleted + 1,
        streakCount: newStreak,
        lastActivityDate: today,
        level: getLevel(newXp),
        updatedAt: new Date(),
      }).where(eq(schema.userProgress.id, langProg.id));
    } else {
      await db.insert(schema.userProgress).values({
        userId: user.id,
        languageCode,
        xp: xpEarned,
        streakCount: 1,
        lastActivityDate: today,
        level: getLevel(xpEarned),
        wordsMastered: correctCards,
        sessionsCompleted: 1,
      });
    }

    // Upsert global "all" progress
    const [globalProg] = await db.select().from(schema.userProgress)
      .where(and(eq(schema.userProgress.userId, user.id), eq(schema.userProgress.languageCode, "all")));

    if (globalProg) {
      let newStreak = globalProg.streakCount;
      if (globalProg.lastActivityDate) {
        const last = new Date(globalProg.lastActivityDate);
        const todayDate = new Date(today);
        const diffDays = Math.floor((todayDate.getTime() - last.getTime()) / 86400000);
        if (diffDays === 1) newStreak += 1;
        else if (diffDays > 1) newStreak = 1;
      }
      const newXp = globalProg.xp + xpEarned;
      await db.update(schema.userProgress).set({
        xp: newXp,
        wordsMastered: globalProg.wordsMastered + correctCards,
        sessionsCompleted: globalProg.sessionsCompleted + 1,
        streakCount: newStreak,
        lastActivityDate: today,
        level: getLevel(newXp),
        updatedAt: new Date(),
      }).where(eq(schema.userProgress.id, globalProg.id));
    } else {
      await db.insert(schema.userProgress).values({
        userId: user.id,
        languageCode: "all",
        xp: xpEarned,
        streakCount: 1,
        lastActivityDate: today,
        level: getLevel(xpEarned),
        wordsMastered: correctCards,
        sessionsCompleted: 1,
      });
    }

    // Badge checks
    const BADGE_DEFS = [
      { key: "first_word", name: "First Word", description: "Learned your first word!", icon: "🌱" },
      { key: "first_perfect", name: "Perfect Session", description: "Got a perfect score!", icon: "⭐" },
      { key: "streak_3", name: "3-Day Streak", description: "3 days in a row!", icon: "🔥" },
      { key: "streak_7", name: "Week Warrior", description: "7-day streak!", icon: "🏆" },
      { key: "streak_30", name: "Monthly Master", description: "30-day streak!", icon: "👑" },
      { key: "words_10", name: "Word Collector", description: "Mastered 10 words!", icon: "📚" },
      { key: "words_50", name: "Vocabulary Builder", description: "Mastered 50 words!", icon: "🎯" },
      { key: "words_100", name: "Word Master", description: "Mastered 100 words!", icon: "🌟" },
      { key: "sessions_5", name: "Dedicated Learner", description: "Completed 5 sessions!", icon: "💪" },
      { key: "sessions_25", name: "Language Champion", description: "Completed 25 sessions!", icon: "🚀" },
    ];

    const earnedBadges = await db.select().from(schema.badges).where(eq(schema.badges.userId, user.id));
    const earnedKeys = new Set(earnedBadges.map(b => b.badgeKey));
    const newBadges: string[] = [];

    const allProg = await db.select().from(schema.userProgress).where(eq(schema.userProgress.userId, user.id));
    const g = allProg.find(p => p.languageCode === "all");

    const checks = [
      { key: "first_word", cond: (g?.wordsMastered || 0) >= 1 },
      { key: "first_perfect", cond: isPerfect },
      { key: "streak_3", cond: (g?.streakCount || 0) >= 3 },
      { key: "streak_7", cond: (g?.streakCount || 0) >= 7 },
      { key: "streak_30", cond: (g?.streakCount || 0) >= 30 },
      { key: "words_10", cond: (g?.wordsMastered || 0) >= 10 },
      { key: "words_50", cond: (g?.wordsMastered || 0) >= 50 },
      { key: "words_100", cond: (g?.wordsMastered || 0) >= 100 },
      { key: "sessions_5", cond: (g?.sessionsCompleted || 0) >= 5 },
      { key: "sessions_25", cond: (g?.sessionsCompleted || 0) >= 25 },
    ];

    for (const check of checks) {
      if (check.cond && !earnedKeys.has(check.key)) {
        await db.insert(schema.badges).values({ userId: user.id, badgeKey: check.key });
        newBadges.push(check.key);
      }
    }

    return c.json({ xpEarned, isPerfect, newBadges }, 200);
  });
