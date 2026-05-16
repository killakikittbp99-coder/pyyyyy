# Arkan2 PvP - Product Requirements Document

## Original Problem Statement
Dark fantasy Metin2 PvP server website for **Arkan2 PvP** (95.138.193.138).
Hero section, server features, top 5/100 ranking, news, downloads.
Neon blue + black theme, responsive, fully integrated with the live game DB.

## Architecture (Iteration 3 - LIVE)
- **Backend**: FastAPI + aiomysql pool (LIVE Metin2 MariaDB) + MongoDB (news/downloads/sms_packages)
- **Auth**: writes/reads directly to `account.account` table; MySQL OLD `*SHA1(SHA1(pwd))` hash
- **JWT**: Bearer in localStorage `arkan2_token`, 24h, sub=MySQL account.id
- **reCAPTCHA v2 checkbox**: site key in env, secret verified server-side
- **Frontend**: React + Tailwind + shadcn/ui + sonner, fonts Cinzel Decorative + Outfit

## Iterations
### Iteration 1 (Feb 2026) - MVP with MongoDB
- Auth bcrypt, public endpoints, all main pages, dark fantasy design

### Iteration 2 (Feb 2026) - PHP-compatible schema
- Schema: `{login, real_name, email, social_id, coins}` matching PHP register_process.php
- MySQL OLD password hash for game DB compatibility
- New pages: /profil (account+characters+change-password), /sms (coin packages)

### Iteration 3 (Feb 2026) - LIVE MySQL Integration
- aiomysql pool to `95.138.193.138` (568 accounts, 839 chars at integration time)
- Auth NOW writes directly to `account.account` (real game accounts)
- `/api/server-stats` LIVE: `last_play >= NOW() - INTERVAL 10 MINUTE` for online_now
- `/api/rankings?limit=100` LIVE: real top players JOIN guild_member + guild + account, filter `[%]%` and BLOCK status
- `/api/me/characters` LIVE: `SELECT FROM player.player WHERE account_id = ?`
- Job mapping: 0,4=Harcos / 1,5=Nindzsa / 2,6=Sura / 3,7=Sámán
- Google reCAPTCHA v2 on `/regisztracio` (server-side verify)
- RECAPTCHA_BYPASS_TOKEN env var for E2E testing (must be removed for prod)

## Test Results
- **Iteration 1**: 10/10 backend + 100% frontend
- **Iteration 2**: 17/17 backend + 100% frontend
- **Iteration 3**: 19/19 backend + 100% frontend (LIVE MySQL)

## P0 Features (DONE)
- [x] All hero, features, ranking, news, downloads, auth, profile, SMS pages
- [x] Live MySQL: stats, rankings, characters, auth read/write
- [x] reCAPTCHA v2 on register

## P1 Backlog (Production Hardening)
- [ ] **Remove `RECAPTCHA_BYPASS_TOKEN` from production .env** ⚠️ CRITICAL before live deploy
- [ ] Rate limiting / brute-force lockout on `/api/auth/login` (5 fails = 15min lockout per IP)
- [ ] Tighten CORS: replace `CORS_ORIGINS=*` with explicit origin list
- [ ] Migrate FastAPI `on_event` → lifespan context manager
- [ ] Password reset flow (Resend email + `passlost_token` column in account)
- [ ] News detail page route
- [ ] Admin panel (web_admin>0) for news/sms_packages CRUD

## P2 Backlog
- [ ] Donation/VIP module (Stripe alongside SMS)
- [ ] Discord bot for live ranking updates
- [ ] Multi-language (HU/EN)
- [ ] Pagination on /me/characters and rankings

## Test Credentials & Bypass
See `/app/memory/test_credentials.md` for full testing instructions.
Bypass token (TEMPORARY): `TEST-RECAPTCHA-BYPASS-d83f9a1b`
