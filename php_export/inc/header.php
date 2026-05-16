<?php
require_once __DIR__ . '/functions.php';
arkan_session_start();
$current = current_user();
$current_page = basename($_SERVER['PHP_SELF']);
$page_title   = $page_title ?? ($serverSettings['title']);
?><!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#050508">
  <title><?= e($page_title) ?> | Arkan2 PvP</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="css/style.css">
  <?php if (!empty($extra_head)) echo $extra_head; ?>
</head>
<body class="grain-overlay">

<header class="navbar" id="navbar">
  <div class="container navbar-inner">
    <a href="index.php" class="logo">
      <span class="logo-icon"><i class="fa-solid fa-swords"></i></span>
      <span class="logo-text">
        <span class="logo-name">ARKAN2</span>
        <span class="logo-sub">P V P&nbsp;&nbsp;S E R V E R</span>
      </span>
    </a>

    <nav class="nav-desktop" aria-label="Főmenü">
      <a href="index.php"     class="nav-link <?= $current_page==='index.php'     ? 'active' : '' ?>">Főoldal</a>
      <a href="hirek.php"     class="nav-link <?= $current_page==='hirek.php'     ? 'active' : '' ?>">Hírek</a>
      <a href="ranglista.php" class="nav-link <?= $current_page==='ranglista.php' ? 'active' : '' ?>">Ranglista</a>
      <a href="letoltes.php"  class="nav-link <?= $current_page==='letoltes.php'  ? 'active' : '' ?>">Letöltés</a>
      <a href="rendeles.php"  class="nav-link <?= $current_page==='rendeles.php'  ? 'active' : '' ?>">Rendelés</a>
    </nav>

    <div class="nav-cta">
      <?php if ($current): ?>
        <a href="profil.php" class="nav-user">
          <i class="fa-solid fa-user"></i>
          <span><?= e($current['login']) ?></span>
        </a>
        <a href="kilepes.php" class="btn-ghost">
          <i class="fa-solid fa-arrow-right-from-bracket"></i> Kilépés
        </a>
      <?php else: ?>
        <a href="belepes.php" class="nav-link-cta">Belépés</a>
        <a href="register.php" class="btn-primary btn-sm">Regisztráció</a>
      <?php endif; ?>
    </div>

    <button class="nav-toggle" id="navToggle" aria-label="Menü megnyitása" aria-expanded="false">
      <i class="fa-solid fa-bars"></i>
    </button>
  </div>

  <nav class="nav-mobile" id="navMobile" hidden>
    <a href="index.php"     class="<?= $current_page==='index.php'     ? 'active' : '' ?>">Főoldal</a>
    <a href="hirek.php"     class="<?= $current_page==='hirek.php'     ? 'active' : '' ?>">Hírek</a>
    <a href="ranglista.php" class="<?= $current_page==='ranglista.php' ? 'active' : '' ?>">Ranglista</a>
    <a href="letoltes.php"  class="<?= $current_page==='letoltes.php'  ? 'active' : '' ?>">Letöltés</a>
    <a href="rendeles.php"  class="<?= $current_page==='rendeles.php'  ? 'active' : '' ?>">Rendelés</a>
    <div class="nav-mobile-cta">
      <?php if ($current): ?>
        <a href="profil.php" class="btn-secondary btn-block">
          <i class="fa-solid fa-user"></i> Profil (<?= e($current['login']) ?>)
        </a>
        <a href="kilepes.php" class="btn-ghost btn-block">
          <i class="fa-solid fa-arrow-right-from-bracket"></i> Kilépés
        </a>
      <?php else: ?>
        <a href="belepes.php" class="btn-ghost btn-block">Belépés</a>
        <a href="register.php" class="btn-primary btn-block">Regisztráció</a>
      <?php endif; ?>
    </div>
  </nav>
</header>

<main class="main">
