<?php
require_once __DIR__ . '/inc/functions.php';
arkan_session_start();
if (is_logged_in()) { header('Location: profil.php'); exit; }
$page_title = 'Regisztráció';
$error = $_SESSION['register_error'] ?? null;
$old   = $_SESSION['register_old'] ?? [];
unset($_SESSION['register_error'], $_SESSION['register_old']);
$extra_head = '<script src="https://www.google.com/recaptcha/api.js" async defer></script>';
require __DIR__ . '/inc/header.php';
?>
<section class="auth-wrap">
  <div class="auth-card lg">
    <div class="auth-head">
      <div class="eyebrow both">Új Hős</div>
      <h1 class="h1" style="font-size:2.25rem;">Csatlakozz a <span style="color:var(--primary);" class="neon-text">harchoz</span></h1>
      <p class="lead" style="font-size:0.875rem;">Hozz létre fiókot és lépj be Arkan világába</p>
    </div>

    <form method="post" action="register_process.php" class="auth-form">
      <?php if ($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>

      <div class="field">
        <label class="field-label" for="login">Login (4-16 karakter)</label>
        <div class="field-input-wrap">
          <i class="fa-solid fa-user field-icon"></i>
          <input class="field-input" type="text" id="login" name="login" required minlength="4" maxlength="16" value="<?= e($old['login'] ?? '') ?>" autocomplete="username" placeholder="harcos99">
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="real_name">Valódi név (max 16 karakter)</label>
        <div class="field-input-wrap">
          <i class="fa-solid fa-user field-icon"></i>
          <input class="field-input" type="text" id="real_name" name="real_name" required minlength="2" maxlength="16" value="<?= e($old['real_name'] ?? '') ?>" placeholder="Kovács János">
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="email">Email</label>
        <div class="field-input-wrap">
          <i class="fa-solid fa-envelope field-icon"></i>
          <input class="field-input" type="email" id="email" name="email" required maxlength="100" value="<?= e($old['email'] ?? '') ?>" autocomplete="email" placeholder="hos@arkan2.hu">
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="social_id">Személyi szám (7 számjegy)</label>
        <div class="field-input-wrap">
          <i class="fa-solid fa-id-card field-icon"></i>
          <input class="field-input" type="text" id="social_id" name="social_id" required pattern="[0-9]{7}" maxlength="7" inputmode="numeric" value="<?= e($old['social_id'] ?? '') ?>" placeholder="1234567">
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="password">Jelszó (min 6 karakter)</label>
        <div class="field-input-wrap">
          <i class="fa-solid fa-lock field-icon"></i>
          <input class="field-input" type="password" id="password" name="password" required minlength="6" autocomplete="new-password" placeholder="••••••••">
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="confirmPassword">Jelszó megerősítése</label>
        <div class="field-input-wrap">
          <i class="fa-solid fa-lock field-icon"></i>
          <input class="field-input" type="password" id="confirmPassword" name="confirmPassword" required minlength="6" autocomplete="new-password" placeholder="••••••••">
        </div>
      </div>

      <div class="recaptcha-wrap">
        <div class="g-recaptcha" data-sitekey="<?= e(RECAPTCHA_SITE_KEY) ?>" data-theme="dark"></div>
      </div>

      <button type="submit" class="btn-primary btn-block"><i class="fa-solid fa-user-plus"></i> Regisztráció</button>

      <div class="auth-foot">Van már fiókod? <a href="belepes.php">Lépj be</a></div>
    </form>
  </div>
</section>
<?php require __DIR__ . '/inc/footer.php'; ?>
