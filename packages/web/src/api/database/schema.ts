import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export * from "./auth-schema";

export const userProgress = sqliteTable("user_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  languageCode: text("language_code").notNull(),
  xp: integer("xp").notNull().default(0),
  streakCount: integer("streak_count").notNull().default(0),
  lastActivityDate: text("last_activity_date"),
  level: text("level").notNull().default("Beginner"),
  wordsMastered: integer("words_mastered").notNull().default(0),
  sessionsCompleted: integer("sessions_completed").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const vocabulary = sqliteTable("vocabulary", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  languageCode: text("language_code").notNull(),
  word: text("word").notNull(),
  translation: text("translation").notNull(),
  transliteration: text("transliteration"),
  exampleSentence: text("example_sentence"),
  category: text("category").notNull().default("Greetings"),
  difficulty: integer("difficulty").notNull().default(1),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const userWordHistory = sqliteTable("user_word_history", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  vocabularyId: integer("vocabulary_id").notNull(),
  attempts: integer("attempts").notNull().default(0),
  correct: integer("correct").notNull().default(0),
  lastSeenAt: integer("last_seen_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const badges = sqliteTable("badges", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  badgeKey: text("badge_key").notNull(),
  earnedAt: integer("earned_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const flashcardSessions = sqliteTable("flashcard_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  languageCode: text("language_code").notNull(),
  mode: text("mode").notNull().default("flashcard"),
  direction: text("direction").notNull().default("en_to_lang"),
  cardsSeen: integer("cards_seen").notNull().default(0),
  cardsCorrect: integer("cards_correct").notNull().default(0),
  xpEarned: integer("xp_earned").notNull().default(0),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  isPerfect: integer("is_perfect", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
