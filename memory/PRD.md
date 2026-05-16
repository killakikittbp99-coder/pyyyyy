# Arkan2 PvP - Product Requirements Document

## Original Problem Statement
Dark fantasy Metin2 PvP server website for **Arkan2 PvP**.
Hero section, server features, top 5 ranking, news, downloads.
Neon blue + black theme, responsive.

## User Choices (Iteration 1)
- Full functionality with JWT auth
- 3 download options with real Mega/Drive URLs
- Server name: Arkan2 PvP

## User Choices (Iteration 2)
- Same registration form fields as PHP server (login, real_name, email, social_id, password, confirmPassword)
- Mock data for stats/characters (no live MySQL link from preview env)
- SMS packages list page (5 csomag: 50/120/280/600/1000 coin)
- User profile panel with characters list + change password
- MySQL OLD-style password hashing for direct compatibility with Metin2 game DB

## Architecture
- **Backend**: FastAPI + MongoDB (motor async). MySQL OLD `*SHA1(SHA1(pwd))` uppercase hex password hashing (matches Metin2 `account.password` column format)
- **Frontend**: React + Tailwind + shadcn/ui + sonner, fonts: Cinzel Decorative + Outfit + JetBrains Mono
- **Auth**: JWT Bearer tokens in localStorage (key `arkan2_token`), 24h expiry
- **Styling**: neon #00D2FF + deep black #050508, grain texture, scanlines, angular clip-path cards

## Implemented Features

### Iteration 1 (Feb 2026)
- Auth (register/login/me/logout) with bcrypt
- Public endpoints: server-stats, rankings, news, downloads
- Pages: Home, Letöltés, Regisztráció, Belépés, Hírek, Ranglista
- Components: Navbar, Footer, Hero, Stats, Features, Ranking, News

### Iteration 2 (Feb 2026)
- **Schema migration**: `{email, username}` → `{login, real_name, email, social_id, coins, status}`
- **MySQL-compatible password hashing**: `*SHA1(SHA1(password))` uppercase hex
- **Login accepts** either login or email as identifier
- **New endpoints**: POST /api/auth/change-password, GET /api/me/characters, GET /api/sms-packages
- **New pages**:
  - `/profil` - account info, coins balance, characters list, change password form
  - `/sms` - 5 SMS packages with copy-to-clipboard SMS text + 3-step "how it works"
- Registration form now has 6 fields matching the PHP register_process.php
- Personalized SMS text (`ARKAN2 X {login}`) for logged-in users

## Test Results
- **Iteration 1**: 10/10 backend + 100% frontend
- **Iteration 2**: 17/17 backend + 100% frontend

## P0 Features (DONE)
- [x] Hero, Features, Ranking, News, Downloads, Auth, Profile, SMS Packages

## P1 Backlog (Future)
- [ ] Live MySQL integration (when whitelisted): real online_now via `last_play >= NOW() - INTERVAL 10 MIN`, real characters from `player.player`, real rankings via `ORDER BY allplayer_killed DESC`
- [ ] News detail page (currently inline body on /hirek)
- [ ] Admin panel (CRUD news, rankings)
- [ ] Password reset flow (Resend email)
- [ ] Rate limiting / brute-force on /api/auth/login (5 attempts = 15 min lockout)
- [ ] reCAPTCHA on register (PHP uses Google reCAPTCHA v2)

## P2 Backlog
- [ ] Donation / VIP module (Stripe integration alongside SMS)
- [ ] Discord bot for live ranking updates
- [ ] Multi-language (HU/EN)
- [ ] Migrate FastAPI on_event → lifespan context manager
- [ ] Refresh token + token revocation

## Test Credentials
See `/app/memory/test_credentials.md`
