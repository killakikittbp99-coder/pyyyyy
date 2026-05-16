<?php
require_once __DIR__ . '/inc/functions.php';
arkan_session_start();
if (is_logged_in()) { header('Location: profil.php'); exit; }
$page_title = 'Belépés';
$error = $_SESSION['login_error'] ?? null;
$old   = $_SESSION['login_old'] ?? [];
unset($_SESSION['login_error'], $_SESSION['login_old']);
require __DIR__ . '/inc/header.php';
?>
<section class="auth-wrap">
  <div class="auth-card">
    <div class="auth-head">
      <div class="eyebrow both">Belépés</div>
      <h1 class="h1" style="font-size:2.25rem;">Üdv újra, <span style="color:var(--primary);" class="neon-text">harcos</span></h1>
      <p class="lead" style="font-size:0.875rem;">Lépj be a fiókodba</p>
    </div>

    <form method="post" action="belepes_process.php" class="auth-form">
      <?php if ($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>

      <div class="field">
        <label class="field-label" for="login">Login vagy Email</label>
        <div class="field-input-wrap">
          <i class="fa-solid fa-user field-icon"></i>
          <input class="field-input" type="text" id="login" name="login" required value="<?= e($old['login'] ?? '') ?>" autocomplete="username" placeholder="harcos99 vagy hos@arkan2.hu">
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="password">Jelszó</label>
        <div class="field-input-wrap">
          <i class="fa-solid fa-lock field-icon"></i>
          <input class="field-input" type="password" id="password" name="password" required autocomplete="current-password" placeholder="••••••••">
        </div>
      </div>

      <button type="submit" class="btn-primary btn-block"><i class="fa-solid fa-right-to-bracket"></i> Belépés</button>

      <div class="auth-foot">Nincs fiókod? <a href="register.php">Regisztrálj</a></div>
    </form>
  </div>
</section>
<?php require __DIR__ . '/inc/footer.php'; ?>
