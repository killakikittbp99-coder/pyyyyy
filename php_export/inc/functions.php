<?php
// ============================================
// Arkan2 PvP - Helper függvények
// ============================================

require_once __DIR__ . '/../config.inc.php';

// ---- Session indítás (minden oldalon hívd!) ----
function arkan_session_start() {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

// ---- MySQL kapcsolat ----
function db_connect() {
    static $conn = null;
    if ($conn !== null) return $conn;
    $conn = new mysqli(SQL_HP_HOST, SQL_HP_USER, SQL_HP_PASS, SQL_HP_DB, SQL_HP_PORT);
    if ($conn->connect_error) {
        die('Adatbázis hiba: ' . htmlspecialchars($conn->connect_error));
    }
    $conn->set_charset('utf8');
    return $conn;
}

// ---- Metin2 *SHA1(SHA1(pwd)) jelszó hash ----
function mysql_password_hash($password) {
    $stage1 = sha1($password, true);
    $stage2 = sha1($stage1);
    return '*' . strtoupper($stage2);
}

// ---- Bejelentkezett-e a felhasználó? ----
function is_logged_in() {
    return isset($_SESSION['user_id']) && $_SESSION['user_id'];
}

function current_user() {
    if (!is_logged_in()) return null;
    $conn = db_connect();
    $stmt = $conn->prepare(
        "SELECT id, login, real_name, email, social_id, status, coins, jcoins, web_admin, create_time
         FROM account WHERE id = ? LIMIT 1"
    );
    $stmt->bind_param('i', $_SESSION['user_id']);
    $stmt->execute();
    $res = $stmt->get_result();
    $user = $res ? $res->fetch_assoc() : null;
    $stmt->close();
    return $user;
}

function require_login() {
    if (!is_logged_in()) {
        header('Location: belepes.php');
        exit;
    }
}

// ---- reCAPTCHA ellenőrzés (PHP, mint a register_process.php-ben) ----
function verify_recaptcha($response_token, $remote_ip = '') {
    if (empty($response_token)) return false;
    $secret = RECAPTCHA_SECRET;

    // 1) Próbáljuk file_get_contents (allow_url_fopen kell hozzá)
    $url = "https://www.google.com/recaptcha/api/siteverify?secret=" . urlencode($secret)
         . "&response=" . urlencode($response_token)
         . "&remoteip=" . urlencode($remote_ip);
    $verify = @file_get_contents($url);

    // 2) Fallback cURL-re
    if ($verify === false && function_exists('curl_init')) {
        $ch = curl_init('https://www.google.com/recaptcha/api/siteverify');
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
            'secret'   => $secret,
            'response' => $response_token,
            'remoteip' => $remote_ip,
        ]));
        curl_setopt($ch, CURLOPT_TIMEOUT, 8);
        $verify = curl_exec($ch);
        curl_close($ch);
    }
    if (!$verify) return false;
    $result = json_decode($verify);
    return $result && !empty($result->success);
}

// ---- Cache-elt szerver statisztika (10 másodperc) ----
function get_server_stats() {
    static $cache = null;
    static $cache_at = 0;
    if ($cache !== null && (time() - $cache_at) < 10) return $cache;

    $conn = db_connect();
    $stats = [
        'registered_accounts' => 0,
        'total_characters'    => 0,
        'online_now'          => 0,
        'last_24h'            => 0,
    ];
    if ($r = $conn->query("SELECT COUNT(*) AS c FROM account.account")) {
        $stats['registered_accounts'] = (int)$r->fetch_assoc()['c'];
    }
    if ($r = $conn->query("SELECT COUNT(*) AS c FROM player.player")) {
        $stats['total_characters'] = (int)$r->fetch_assoc()['c'];
    }
    if ($r = $conn->query("SELECT COUNT(*) AS c FROM player.player WHERE last_play >= NOW() - INTERVAL 10 MINUTE")) {
        $stats['online_now'] = (int)$r->fetch_assoc()['c'];
    }
    if ($r = $conn->query("SELECT COUNT(*) AS c FROM player.player WHERE last_play >= NOW() - INTERVAL 1 DAY")) {
        $stats['last_24h'] = (int)$r->fetch_assoc()['c'];
    }
    $cache = $stats;
    $cache_at = time();
    return $cache;
}

// ---- Top ranglista lekérése ----
function get_top_rankings($limit = 100) {
    $limit = max(1, min((int)$limit, 100));
    $conn = db_connect();
    $sql = "SELECT p.name, p.job, p.level, p.allplayer_killed AS pk, p.playtime, g.name AS guild_name
            FROM player.player p
            LEFT JOIN player.guild_member gm ON gm.pid = p.id
            LEFT JOIN player.guild g ON g.id = gm.guild_id
            LEFT JOIN account.account a ON a.id = p.account_id
            WHERE p.name NOT LIKE '[%]%'
              AND (a.status IS NULL OR a.status <> 'BLOCK')
            ORDER BY p.allplayer_killed DESC
            LIMIT " . $limit;
    $res = $conn->query($sql);
    if (!$res) return [];
    global $JOB_NAMES;
    $rows = [];
    $rank = 1;
    while ($r = $res->fetch_assoc()) {
        $rows[] = [
            'rank'           => $rank++,
            'name'           => $r['name'],
            'char_class'     => $JOB_NAMES[(int)$r['job']] ?? 'Ismeretlen',
            'level'          => (int)$r['level'],
            'pk_score'       => (int)$r['pk'],
            'guild'          => $r['guild_name'],
            'playtime_hours' => (int)(((int)$r['playtime']) / 60),
        ];
    }
    return $rows;
}

// ---- A bejelentkezett felhasználó karakterei ----
function get_my_characters() {
    if (!is_logged_in()) return [];
    $conn = db_connect();
    $stmt = $conn->prepare(
        "SELECT name, job, level, playtime, last_play
         FROM player.player WHERE account_id = ?
         ORDER BY level DESC, playtime DESC"
    );
    $stmt->bind_param('i', $_SESSION['user_id']);
    $stmt->execute();
    $res = $stmt->get_result();
    global $JOB_NAMES;
    $out = [];
    while ($r = $res->fetch_assoc()) {
        $out[] = [
            'name'           => $r['name'],
            'char_class'     => $JOB_NAMES[(int)$r['job']] ?? 'Ismeretlen',
            'level'          => (int)$r['level'],
            'playtime_hours' => (int)(((int)$r['playtime']) / 60),
            'last_play'      => $r['last_play'],
        ];
    }
    $stmt->close();
    return $out;
}

// ---- Sima escape ----
function e($s) {
    return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function format_hu_date($iso) {
    if (!$iso) return '';
    $t = strtotime($iso);
    if (!$t) return e($iso);
    static $months = [1=>'jan',2=>'febr',3=>'márc',4=>'ápr',5=>'máj',6=>'jún',7=>'júl',8=>'aug',9=>'szept',10=>'okt',11=>'nov',12=>'dec'];
    return date('Y. ', $t) . $months[(int)date('n', $t)] . '. ' . date('j.', $t);
}

function class_color($char_class) {
    switch ($char_class) {
        case 'Harcos':  return 'class-warrior';
        case 'Nindzsa': return 'class-ninja';
        case 'Sura':    return 'class-sura';
        case 'Sámán':   return 'class-shaman';
        default:        return 'class-unknown';
    }
}
