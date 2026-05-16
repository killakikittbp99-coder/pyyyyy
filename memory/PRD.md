# Arkan2 PvP - Product Requirements Document

## Original Problem Statement
Készíts egy modern, letisztult, de sötét hangulatú (dark fantasy stílusú) weboldalt a 'SajátMetin2' nevű PvP MMORPG szerveremhez. (Tényleges szerver név: **Arkan2 PvP**)

A főoldalon legyen egy epikus hős szekció (Hero section) egy nagy 'Letöltés' és egy 'Regisztráció' gombbal. Kellene egy 'Szerver jellemzői' rész modern kártyákkal (pl. Max szint: 105, 100% PvP, egyedi kosztümök, aktív rendezvények). Kérnék egy 'Karakter ranglista' (Top 5 játékos) komponenst és egy 'Hírek/Események' szekciót is. A dizájn legyen reszponzív (mobilbarát), neon kék és fekete színekkel.

## User Choices
- Full functionality (working JWT auth + backend)
- 3 download options with real URLs (Mega, Drive, Patcher)
- Server name: Arkan2 PvP

## Architecture
- **Backend**: FastAPI + MongoDB (motor async) + JWT auth (bcrypt password hashing, PyJWT tokens)
- **Frontend**: React + React Router + Tailwind + shadcn/ui + sonner toasts
- **Auth**: JWT Bearer tokens in localStorage (key: `arkan2_token`), 24h expiry
- **Styling**: Cinzel Decorative + Outfit + JetBrains Mono fonts, neon blue (#00D2FF) + deep black (#050508), grain texture + scanlines + angular clip-path cards

## Implemented (Feb 2026)
### Backend (/app/backend/server.py)
- Auth: POST /api/auth/register, /api/auth/login, GET /api/auth/me, POST /api/auth/logout
- Public: GET /api/server-stats, /api/rankings, /api/news, /api/news/{id}, /api/downloads
- Auto-seed on startup: admin user, top 5 rankings, 3 news items, 3 download links
- MongoDB indexes: users.email (unique), users.id (unique)

### Frontend (/app/frontend/src)
- Pages: HomePage, DownloadPage, RegisterPage, LoginPage, NewsPage, RankingPage
- Components: Navbar (with mobile hamburger), Footer, HeroSection, StatsBar, FeaturesSection, RankingSection, NewsSection
- AuthContext with login/register/logout
- Axios interceptor for Bearer token attachment
- All interactive elements have `data-testid`

### Testing
- All 10 backend pytest tests pass (100%)
- Frontend e2e tests pass (100%): hero, stats, features, rankings, news, navigation, downloads, register/login/logout, mobile menu

## User Personas
- **Player (anonymous)**: browses server info, rankings, news, downloads the client
- **Registered player**: creates account, can browse personalized content
- **Admin**: seeded automatically (admin@arkan2.hu / Admin123!)

## P0 Features (DONE)
- [x] Hero section with Download + Register CTAs
- [x] Server features cards (4 items)
- [x] Top 5 ranking component
- [x] News/events section
- [x] Responsive mobile design
- [x] JWT auth (register/login/me/logout)
- [x] Download page with 3 cards (real URLs)

## P1 Backlog (Future)
- [ ] Real server stats (online players from game DB)
- [ ] Admin panel for CRUD on news/rankings
- [ ] Password reset flow
- [ ] Rate limiting / brute-force protection on /api/auth/login
- [ ] News detail page (currently only excerpt + body inline)
- [ ] Migrate to FastAPI lifespan context manager (deprecation warning)

## P2 Backlog
- [ ] Email verification on registration
- [ ] User profile page (linked game character, settings)
- [ ] Donation / shop integration
- [ ] Discord bot integration for live ranking updates
- [ ] Multi-language support (HU/EN)
