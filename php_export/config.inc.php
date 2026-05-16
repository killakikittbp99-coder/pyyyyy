<?php
// ============================================
// Arkan2 PvP - Konfiguráció
// ============================================

// MySQL adatok (a saját Metin2 szervered)
define('SQL_HP_HOST', '95.138.193.138');
define('SQL_HP_PORT', 3306);
define('SQL_HP_USER', 'root');
define('SQL_HP_PASS', 'Legyenerosjelszo12');
define('SQL_HP_DB',   'account');   // Az 'account' és 'player' DB ugyanazon a szerveren

// Google reCAPTCHA v2
define('RECAPTCHA_SITE_KEY', '6LctO3QsAAAAABZUEL9yXKofsSgoqzkduQV-n_zd');
define('RECAPTCHA_SECRET',   '6LctO3QsAAAAAB3mJ329h0D8mogMOFoY2tOz7sW8');

// Weboldal beállítások
$serverSettings = [
    'name'         => 'Arkan2',
    'title'        => 'Arkan2 PvP',
    'url'          => 'https://www.arkan2.hu/',
    'page_entries' => 30,
    'reg_mail'     => 'support@arkan2.hu',
    'pass_mail'    => 'support@arkan2.hu',
];

// Karakter osztály mapping (Metin2 standard)
$JOB_NAMES = [
    0 => 'Harcos', 1 => 'Nindzsa', 2 => 'Sura', 3 => 'Sámán',
    4 => 'Harcos', 5 => 'Nindzsa', 6 => 'Sura', 7 => 'Sámán',
];

// Letöltési linkek (a régi rendszerből)
$DOWNLOADS = [
    [
        'id' => 'mega',
        'title' => 'Kliens (Mega)',
        'description' => 'Töltsd le a játék kliensét a Mega tárhelyről. Gyors letöltés, megbízható szerver.',
        'size' => '2.65 GB',
        'url' => 'https://mega.nz/file/qNlSjTIK#-nva2-xKpw0T8iv7ByjhR1ZU8QKD1RPq7Dx9AeiwblM',
        'provider' => 'Mega',
        'version' => '05.08',
    ],
    [
        'id' => 'drive',
        'title' => 'Kliens (Google Drive)',
        'description' => 'Töltsd le a játék kliensét a Google Drive tárhelyről.',
        'size' => '2.65 GB',
        'url' => 'https://drive.google.com/file/d/10R511xyPgPIQZo2omkDS0UMQId4t6Pah/view?usp=sharing',
        'provider' => 'Google Drive',
        'version' => '05.08',
    ],
    [
        'id' => 'patcher',
        'title' => 'Patcher',
        'description' => 'Töltsd le a Patcher programot, hogy mindig naprakész legyen a kliensed.',
        'size' => '12 MB',
        'url' => 'https://mega.nz/file/TNMz0CDC#GiCH6VXYOm-aOggBmSzeArpdDsDhWiJA3yFtOmAAMpw',
        'provider' => 'Mega',
        'version' => '05.08',
    ],
];

// Hírek (szerkeszd ezt az adminoddal vagy DB-ből töltsd be)
$NEWS = [
    [
        'id' => 'arena-2026',
        'title' => 'Új PvP Aréna Indul',
        'excerpt' => 'Készülj fel az új 5v5-ös csapat aréna megnyitására, ahol valódi dicsőség vár rád.',
        'body' => 'Az új PvP Aréna 2026 márciusában nyílik meg, csapatonként 5 fős összecsapásokkal, ranglistával és exkluzív jutalmakkal. Minden szezonban a top 3 csapat egyedi kosztümöt és címet kap.',
        'image' => 'https://static.prod-images.emergentagent.com/jobs/8da81b08-1dd3-48dc-bcf3-36088d367032/images/4d4b939373918dd84549157a39c1908e293d9aac358f121b23b4f3166dca22ec.png',
        'category' => 'Esemény',
        'published_at' => '2026-02-12',
    ],
    [
        'id' => 'tavaszi-kosztum',
        'title' => 'Tavaszi Kosztüm Frissítés',
        'excerpt' => 'Több mint 20 új, limitált kiadású kosztüm érkezik a boltba és az eseményekbe.',
        'body' => 'A tavaszi frissítés keretében új, kézzel rajzolt kosztümök jelennek meg, beleértve a \'Holdfény Harcos\', \'Sárkány Lovag\' és \'Égi Tanítvány\' sorozatokat.',
        'image' => 'https://static.prod-images.emergentagent.com/jobs/8da81b08-1dd3-48dc-bcf3-36088d367032/images/d1317d2a0a406597a2de7dd7fda441eed86259960ff25de877174c04399a3269.png',
        'category' => 'Frissítés',
        'published_at' => '2026-02-09',
    ],
    [
        'id' => 'patch-0508',
        'title' => 'Patch 05.08 - Egyensúly Frissítés',
        'excerpt' => 'Karakter osztály egyensúly és új skillrendszer érkezik a legújabb patchhel.',
        'body' => 'A 05.08 patch jelentős változásokat hoz a Sura és Sámán osztályoknál, valamint új P-szinteket vezet be 105-ös szint felett.',
        'image' => 'https://static.prod-images.emergentagent.com/jobs/8da81b08-1dd3-48dc-bcf3-36088d367032/images/8b2ac2b8d0ea7f93ef9776772aea1438d0bde9b7b238502076d5d82759422d65.png',
        'category' => 'Patch',
        'published_at' => '2026-02-04',
    ],
];

// Hero háttér (módosítsd a saját képedre)
define('HERO_BG_IMAGE', 'https://static.prod-images.emergentagent.com/jobs/8da81b08-1dd3-48dc-bcf3-36088d367032/images/ecb6b548eba9f88687b3c8db5ca2389175c9a1e3e89f6216d59fbe3c75030572.png');
