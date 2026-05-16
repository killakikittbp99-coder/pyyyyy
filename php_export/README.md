# Arkan2 PvP — PHP verzió (Nethely / shared hosting telepítés)

Ez a mappa egy **kész, működő PHP weboldal**, amely **pontosan ugyanúgy néz ki és működik**, mint a React verzió.
Egyszerű PHP tárhelyre (Nethely, c-panel stb.) tehető fel — semmilyen Node.js, Python vagy build folyamat nem kell hozzá.

## Fájlszerkezet

```
arkan2_php/
├── index.php              # Főoldal (hero, stats, features, top 5 ranglista, hírek)
├── hirek.php              # Hírek lista
├── ranglista.php          # Top 100 ranglista (élő MySQL)
├── letoltes.php           # Letöltés (3 link)
├── rendeles.php           # PayPal (vps4you.hu) MD + JD widget
├── register.php           # Regisztráció form (reCAPTCHA)
├── register_process.php   # Regisztráció backend (POST handler)
├── belepes.php            # Belépés form
├── belepes_process.php    # Belépés backend
├── kilepes.php            # Kilépés (session destroy)
├── profil.php             # User panel (adatok, coinok, karakterek, jelszóváltás)
├── profil_process.php     # Jelszó változtatás backend
├── config.inc.php         # ⚙️ ITT állítsd a MySQL és reCAPTCHA adatokat
├── inc/
│   ├── header.php         # Közös fejléc (navbar)
│   ├── footer.php         # Közös lábléc
│   └── functions.php      # Helper függvények (DB, jelszó hash, reCAPTCHA verify)
├── css/
│   └── style.css          # A teljes design (~900 sor)
└── js/
    └── main.js            # Mobile menu, copy gomb, fade-in
```

## Követelmények (Nethely / shared hosting)

- PHP 7.4+ vagy 8.x (mysqli + curl ajánlott)
- MySQL/MariaDB elérés (közvetlen vagy SSH tunnellel a játékszerverhez `95.138.193.138`)
- HTTPS (Let's Encrypt vagy a Nethely SSL-je)
- Külső kapcsolat engedélyezve a `google.com/recaptcha` és `vps4you.hu` felé

> **Megjegyzés**: a Metin2 MySQL szervered firewall-ján engedélyezned kell a Nethely tárhely IP-jét (3306-os port), különben a regisztráció és a statisztikák nem fognak működni.

## Telepítés (Lépésről lépésre)

### 1. Töltsd fel a fájlokat
FTP-vel/file managerrel másold át az **összes** fájlt a Nethely tárhely `public_html/` (vagy `www/`) gyökerébe.

### 2. `config.inc.php` szerkesztése
Nyisd meg és állítsd be:

```php
// A saját Metin2 MySQL szervered
define('SQL_HP_HOST', '95.138.193.138');
define('SQL_HP_PORT', 3306);
define('SQL_HP_USER', 'root');
define('SQL_HP_PASS', 'Legyenerosjelszo12');
define('SQL_HP_DB',   'account');

// A saját reCAPTCHA kulcsaid
define('RECAPTCHA_SITE_KEY', '6LctO3QsAAAAABZUEL9yXKofsSgoqzkduQV-n_zd');
define('RECAPTCHA_SECRET',   '6LctO3QsAAAAAB3mJ329h0D8mogMOFoY2tOz7sW8');
```

### 3. reCAPTCHA domain engedélyezés
[Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin)-ban add hozzá az `arkan2.hu` domaint (ha még nincs).

### 4. Tűzfal — Metin2 szerver
A Metin2 VPS-en engedélyezd a Nethely tárhely IP-jét a 3306-os porton (vagy hozz létre egy korlátozott jogosultságú `web_user` MySQL felhasználót csak az `account.*` és `player.*` táblákhoz).

### 5. Próba
- Nyisd meg: `https://arkan2.hu/index.php`
- A főoldalon megjelennek az **élő statisztikák** (regisztrált fiók szám, online játékosok, top 5)
- Próbálj regisztrálni egy teszt fiókot — be kell kerüljön az `account.account` táblába

## Funkciók

| Funkció | URL | Élő MySQL |
|---|---|---|
| Főoldal + stats | `/index.php` | ✅ |
| Hírek | `/hirek.php` | — (config.inc.php tömb) |
| Ranglista (Top 100) | `/ranglista.php` | ✅ `player.player ORDER BY allplayer_killed DESC` |
| Letöltés | `/letoltes.php` | — |
| Rendelés (PayPal) | `/rendeles.php` | iframe-en vps4you.hu MD + JD |
| Regisztráció | `/register.php` | ✅ INSERT `account.account` + reCAPTCHA |
| Belépés | `/belepes.php` | ✅ login VAGY email + `*SHA1(SHA1(pwd))` |
| Profil | `/profil.php` | ✅ adatok + karakterek + coinok |
| Jelszó váltás | `/profil_process.php` | ✅ UPDATE `account.password` |

## Biztonsági javaslatok

1. **MySQL felhasználó**: Készíts egy `web_user` MySQL felhasználót **csak** ezekkel a jogokkal:
   ```sql
   GRANT SELECT, INSERT, UPDATE ON account.account TO 'web_user'@'%';
   GRANT SELECT ON account.smslog TO 'web_user'@'%';
   GRANT SELECT ON player.player TO 'web_user'@'%';
   GRANT SELECT ON player.guild TO 'web_user'@'%';
   GRANT SELECT ON player.guild_member TO 'web_user'@'%';
   FLUSH PRIVILEGES;
   ```
   majd a `config.inc.php`-ben a `root` helyett ezt használd.

2. **HTTPS**: feltétlenül használd.

3. **config.inc.php** kívülre nem szivároghat — esetleg helyezd át `public_html` fölé és `require` paranccsal töltsd be (`require __DIR__ . '/../config.inc.php'`).

4. **Rate limiting**: érdemes Cloudflare-t vagy `mod_security`-t használni a `/belepes_process.php` és `/register_process.php` ellen brute force védelemhez.

5. **smslog** ne látsszon publikusan — csak a `vps4you-308536767-sms.php` és `vps4you-626185568-sms.php` webhook-ok írjanak bele.

## Képek

A hero háttér és hírek képei jelenleg az Emergent CDN-jéről jönnek. Ezeket **töltsd le és tedd a saját szerveredre** (pl. `/image/` mappa), majd cseréld le a `config.inc.php`-ben (`HERO_BG_IMAGE`) és a `$NEWS` tömb `image` mezőit a saját URL-jeidre.

## Hibaelhárítás

| Probléma | Megoldás |
|---|---|
| "Adatbázis hiba: Can't connect to MySQL server" | A Nethely IP-je nincs engedélyezve a Metin2 VPS 3306-os porton |
| reCAPTCHA "Invalid domain" | Add hozzá az `arkan2.hu`-t a Google reCAPTCHA admin-ban |
| Üres top ranglista | A `player.player` táblában nincs sor, vagy a MySQL user nem fér hozzá |
| 500 Internal Server Error | Nézd meg az `error_log`-ot (cPanel → Error log) |
| vps4you.hu widget üres | A scripthez kell külső kapcsolat — egyes shared hostingok blokkolják |

## Frissítés / újabb funkciók

Bármilyen módosítás után csak a megfelelő `.php` fájlt töltsd újra fel — nincs build folyamat, nincs cache buster.

— Készült: 2026 február · Arkan2 PvP · v1.0
