<?php
require_once __DIR__ . '/inc/functions.php';
arkan_session_start();
require_login();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Location: profil.php'); exit; }

$old = $_POST['old_password'] ?? '';
$new = $_POST['new_password'] ?? '';
$cnf = $_POST['confirm_new_password'] ?? '';

function profile_fail($m) { $_SESSION['profile_error'] = $m; header('Location: profil.php'); exit; }

if ($old === '' || $new === '') profile_fail('Tölts ki minden jelszó mezőt!');
if (strlen($new) < 6) profile_fail('Az új jelszó min. 6 karakter!');
if ($new !== $cnf) profile_fail('A két új jelszó nem egyezik!');

$conn = db_connect();
$old_hash = mysql_password_hash($old);
$new_hash = mysql_password_hash($new);
$uid = (int)$_SESSION['user_id'];

$stmt = $conn->prepare("SELECT id FROM account WHERE id = ? AND password = ? LIMIT 1");
$stmt->bind_param('is', $uid, $old_hash);
$stmt->execute(); $stmt->store_result();
if ($stmt->num_rows === 0) { $stmt->close(); profile_fail('A jelenlegi jelszó hibás!'); }
$stmt->close();

$stmt = $conn->prepare("UPDATE account SET password = ? WHERE id = ?");
$stmt->bind_param('si', $new_hash, $uid);
if (!$stmt->execute()) { $err = $stmt->error; $stmt->close(); profile_fail('Adatbázis hiba: ' . $err); }
$stmt->close();

$_SESSION['profile_flash'] = 'Jelszó sikeresen módosítva!';
header('Location: profil.php'); exit;
