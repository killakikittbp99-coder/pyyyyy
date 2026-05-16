<?php
require_once __DIR__ . '/inc/functions.php';
arkan_session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: register.php'); exit;
}

function fail($msg, $keep = []) {
    $_SESSION['register_error'] = $msg;
    $_SESSION['register_old']   = $keep;
    header('Location: register.php'); exit;
}

$login        = trim($_POST['login'] ?? '');
$real_name    = trim($_POST['real_name'] ?? '');
$email        = strtolower(trim($_POST['email'] ?? ''));
$social_id    = trim($_POST['social_id'] ?? '');
$password     = $_POST['password'] ?? '';
$confirmPass  = $_POST['confirmPassword'] ?? '';
$recap        = $_POST['g-recaptcha-response'] ?? '';
$ip           = $_SERVER['REMOTE_ADDR'] ?? '';

$keep = compact('login','real_name','email','social_id');

if (!verify_recaptcha($recap, $ip)) fail('Sikertelen reCAPTCHA ellenőrzés, próbáld újra!', $keep);
if ($login === '' || $real_name === '' || $email === '' || $social_id === '' || $password === '') fail('Minden mezőt ki kell tölteni!', $keep);
if (!preg_match('/^[a-zA-Z0-9_]{4,16}$/', $login)) fail('A login 4-16 karakter (csak betű, szám, _) lehet!', $keep);
if (strlen($real_name) > 16) fail('A valódi név max. 16 karakter lehet!', $keep);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Érvénytelen email cím!', $keep);
if (!preg_match('/^[0-9]{7}$/', $social_id)) fail('A személyi szám pontosan 7 számjegy!', $keep);
if ($password !== $confirmPass) fail('A két jelszó nem egyezik!', $keep);
if (strlen($password) < 6) fail('A jelszó min. 6 karakter!', $keep);

$conn = db_connect();
$login_lc = strtolower($login);

// Duplikáció check
$stmt = $conn->prepare("SELECT id FROM account WHERE login = ? LIMIT 1");
$stmt->bind_param('s', $login_lc); $stmt->execute(); $stmt->store_result();
if ($stmt->num_rows > 0) { $stmt->close(); fail('Ez a felhasználónév már foglalt!', $keep); }
$stmt->close();

$stmt = $conn->prepare("SELECT id FROM account WHERE email = ? LIMIT 1");
$stmt->bind_param('s', $email); $stmt->execute(); $stmt->store_result();
if ($stmt->num_rows > 0) { $stmt->close(); fail('Ez az email cím már regisztrálva van!', $keep); }
$stmt->close();

$hashed = mysql_password_hash($password);
$stmt = $conn->prepare(
    "INSERT INTO account (login, password, real_name, email, social_id, create_time, status)
     VALUES (?, ?, ?, ?, ?, NOW(), 'OK')"
);
$stmt->bind_param('sssss', $login_lc, $hashed, $real_name, $email, $social_id);
if (!$stmt->execute()) { $err = $stmt->error; $stmt->close(); fail('Adatbázis hiba: ' . $err, $keep); }
$new_id = $stmt->insert_id;
$stmt->close();

// Auto-login
$_SESSION['user_id'] = (int)$new_id;
$_SESSION['login']   = $login_lc;

header('Location: profil.php?registered=1'); exit;
