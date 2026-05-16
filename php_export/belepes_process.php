<?php
require_once __DIR__ . '/inc/functions.php';
arkan_session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Location: belepes.php'); exit; }

function login_fail($msg, $keep = []) {
    $_SESSION['login_error'] = $msg;
    $_SESSION['login_old']   = $keep;
    header('Location: belepes.php'); exit;
}

$ident    = strtolower(trim($_POST['login'] ?? ''));
$password = $_POST['password'] ?? '';
if ($ident === '' || $password === '') login_fail('Add meg a felhasználónevet és jelszót!', ['login'=>$ident]);

$conn = db_connect();
$hashed = mysql_password_hash($password);

$stmt = $conn->prepare(
    "SELECT id, login, status FROM account WHERE (login = ? OR email = ?) AND password = ? LIMIT 1"
);
$stmt->bind_param('sss', $ident, $ident, $hashed);
$stmt->execute();
$res = $stmt->get_result();
$user = $res ? $res->fetch_assoc() : null;
$stmt->close();

if (!$user) {
    // Check if exists but blocked
    $stmt = $conn->prepare("SELECT status FROM account WHERE (login = ? OR email = ?) LIMIT 1");
    $stmt->bind_param('ss', $ident, $ident);
    $stmt->execute();
    $r = $stmt->get_result();
    $u = $r ? $r->fetch_assoc() : null;
    $stmt->close();
    if ($u && $u['status'] === 'BLOCK') login_fail('A fiók le van tiltva!', ['login'=>$ident]);
    login_fail('Hibás felhasználónév vagy jelszó!', ['login'=>$ident]);
}

if ($user['status'] === 'BLOCK') login_fail('A fiók le van tiltva!', ['login'=>$ident]);

$_SESSION['user_id'] = (int)$user['id'];
$_SESSION['login']   = $user['login'];
header('Location: profil.php'); exit;
