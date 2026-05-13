import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc } from "drizzle-orm";

export const leaderboard = new Hono()
  .get("/", async (c) => {
    const limit = Math.min(parseInt(c.req.query("limit") ?? "20"), 50);
    // period param accepted but we keep all_time for now (no time-range column)

    const top = await db
      .select({
        userId: schema.userProgress.userId,
        xp: schema.userProgress.xp,
        level: schema.userProgress.level,
        streakCount: schema.userProgress.streakCount,
        wordsMastered: schema.userProgress.wordsMastered,
      })
      .from(schema.userProgress)
      .where(eq(schema.userProgress.languageCode, "all"))
      .orderBy(desc(schema.userProgress.xp))
      .limit(limit);

    const result = await Promise.all(
      top.map(async (p, i) => {
        const [u] = await db
          .select({ name: schema.user.name, email: schema.user.email })
          .from(schema.user)
          .where(eq(schema.user.id, p.userId));
        return {
          rank: i + 1,
          userId: p.userId,
          userName: u?.name || u?.email?.split("@")[0] || "Anonymous",
          totalXP: p.xp,
          level: p.level,
          streakCount: p.streakCount,
          wordsMastered: p.wordsMastered,
        };
      })
    );

    return c.json({ leaderboard: result }, 200);
  });
