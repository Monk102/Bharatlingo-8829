# LinguaXP Task Tracker

## Status: IN PROGRESS

## Steps
- [x] app_init
- [x] design.md
- [ ] DB schema + seed
- [ ] API routes (auth, vocabulary, progress, leaderboard, sarvam)
- [ ] Web: Landing, Auth, Dashboard, Session, Progress, Leaderboard
- [ ] Mobile: index, learn, session, progress, leaderboard, profile
- [ ] bun run build
- [ ] deliver

## Key Decisions
- Auth: email/password via Better Auth
- 10 languages: hi-IN, ta-IN, te-IN, kn-IN, bn-IN, ml-IN, mr-IN, gu-IN, pa-IN, sa-IN
- Sarvam APIs: TTS (Bulbul V3), Translate (mayura:v1), STT (multipart REST), Transliterate
- Style: Colorful playful, dark bg, Nunito font, vibrant accents
- Both learning directions: EN→Lang, Lang→EN
- 3 modes: Flashcard, Listen & Type, Speak It

## Notes
- SARVAM_API_KEY: needs to be in .env (user re-entering)
- All routes chained on app instance
- Always explicit status codes
