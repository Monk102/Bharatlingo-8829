import { Hono } from 'hono';
import { cors } from "hono/cors";
import { auth } from "./auth";
import { vocabulary } from "./routes/vocabulary";
import { progress } from "./routes/progress";
import { leaderboard } from "./routes/leaderboard";
import { sarvam } from "./routes/sarvam";
import { sessions } from "./routes/sessions";
import { badges } from "./routes/badges";

const app = new Hono()
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath('api')
  .get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }, 200))
  .get('/health', (c) => c.json({ status: 'ok' }, 200))
  .route("/vocabulary", vocabulary)
  .route("/progress", progress)
  .route("/leaderboard", leaderboard)
  .route("/sarvam", sarvam)
  .route("/sessions", sessions)
  .route("/badges", badges);

export type AppType = typeof app;
export default app;
