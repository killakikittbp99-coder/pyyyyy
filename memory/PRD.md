# Arkan2 PvP - Product Requirements Document

## Original Problem Statement
Dark fantasy Metin2 PvP server website for **Arkan2 PvP** (95.138.193.138).
Hero section, server features, top 100 ranking, news, downloads, registration, user panel, order page.
Neon blue + black theme, responsive, fully integrated with the live game DB.

## Architecture (Iteration 4 - PRODUCTION READY)
- **Backend**: FastAPI + aiomysql pool (LIVE Metin2 MariaDB) + MongoDB (news/downloads only)
- **Auth**: writes/reads directly to `account.account` table; MySQL OLD `*SHA1(SHA1(pwd))` hash
- **JWT**: Bearer in localStorage `arkan2_token`, 24h, sub=MySQL account.id
- **reCAPTCHA v2 checkbox**: site key in env, secret verified server-side
- **Payment**: PayPal via **vps4you.hu** gateway (third-party iframe widgets)
- **Frontend**: React + Tailwind + shadcn/ui + sonner, fonts Cinzel Decorative + Outfit

## Iterations
### Iteration 1 (Feb 2026) - MVP
- Auth bcrypt, public endpoints, all main pages, dark fantasy design

### Iteration 2 (Feb 2026) - PHP-compatible schema
- Schema: `{login, real_name, email, social_id, coins, jcoins}` matching PHP register
- MySQL OLD password hash for game DB compatibility
- New pages: /profil (account+characters+change-password), /sms (coin packages - DEPRECATED)

### Iteration 3 (Feb 2026) - LIVE MySQL Integration
- aiomysql pool to 95.138.193.138 (568 accounts, 839 chars at integration time)
- Auth NOW writes directly to `account.account` (real game accounts)
- /api/server-stats LIVE: `last_play >= NOW() - INTERVAL 10 MINUTE`
- /api/rankings?limit=100 LIVE: real top players JOIN guild_member + guild + account
- /api/me/characters LIVE from `player.player WHERE account_id = ?`
- Google reCAPTCHA v2 on /regisztracio (server-side verify)
- RECAPTCHA_BYPASS_TOKEN env var for E2E testing

### Iteration 4 (Feb 2026) - PayPal Order Page via vps4you.hu
- New `/rendeles` page with two iframe widgets:
  - **MD rendelés** (Dragon Coin) → vps4you.hu/sms.php?service=224429 → updates `account.coins`
  - **JD rendelés** (Jade Coin) → vps4you.hu/sms.php?service=224413 → updates `account.jcoins`
- Static iframe wrappers: `/public/vps4you-md.html`, `/public/vps4you-jd.html`
- ProfilePage coin card upgraded to show BOTH MD and JD balances
- Legacy `/sms` route aliased to OrderPage
- Webhooks (run on user's VPS — NOT this app):
  - `vps4you-308536767-sms.php` (security 7ffe7787...) → MD/coins
  - `vps4you-626185568-sms.php` (security 1ecaa6bab...) → JD/jcoins

## Test Results
- **Iteration 1**: 10/10 backend + 100% frontend
- **Iteration 2**: 17/17 backend + 100% frontend
- **Iteration 3**: 19/19 backend + 100% frontend (LIVE MySQL)
- **Iteration 4**: 35/35 frontend (PayPal Order page, dual balance, navbar update)

## P0 Features (DONE)
- [x] All hero, features, ranking, news, downloads, auth, profile, order pages
- [x] Live MySQL: stats, rankings, characters, auth read/write
- [x] reCAPTCHA v2 on register
- [x] PayPal/vps4you.hu order page with MD + JD widgets

## P1 Backlog (Production Hardening)
- [ ] **Remove `RECAPTCHA_BYPASS_TOKEN`** from production .env ⚠️
- [ ] Rate limiting / brute-force lockout on `/api/auth/login` (5 fails = 15min lockout per IP)
- [ ] Tighten CORS: replace `CORS_ORIGINS=*` with explicit `https://arkan2.hu`
- [ ] Migrate FastAPI `on_event` → lifespan context manager
- [ ] Password reset flow (Resend email + `passlost_token` column)
- [ ] News detail page route
- [ ] Admin panel for `web_admin>0` users (news/SMS packages CRUD, ban/unban players)
- [ ] Tighten iframe sandbox on /rendeles widgets

## P2 Backlog
- [ ] Discord bot for live ranking updates
- [ ] Multi-language (HU/EN)
- [ ] Pagination on /me/characters and rankings
- [ ] Top1 of the week page (mirror PHP top1.php)

## Deployment
Domain target: `arkan2.hu`. See support_agent response for detailed migration options (Emergent custom domain, GitHub + VPS, manual code copy).

## Test Credentials
See `/app/memory/test_credentials.md`.
Bypass (REMOVE FOR PROD): `TEST-RECAPTCHA-BYPASS-d83f9a1b`

## 2026-06-08 — Pure PHP Export Delivered
- User requested flat HTML/CSS/PHP rewrite for Nethely shared hosting.
- Full equivalent of the React+FastAPI site generated under `/app/php_export/` (22 files, ~94KB raw).
- Pages: index, hirek, ranglista, letoltes, rendeles (PayPal iframe MD/JD), register (+process), belepes (+process), kilepes, profil (+process). Shared inc/{header,footer,functions}.php, css/style.css, js/main.js, config.inc.php.
- Live MySQL credentials (95.138.193.138) + reCAPTCHA keys kept inside config.inc.php per user choice.
- All PHP files pass `php -l` syntax check.
- Packaged as `/app/arkan2_php_website.zip` (32 KB) and exposed at `https://metin2-arena-3.preview.emergentagent.com/arkan2_php_website.zip` for direct download.
