<?php
require_once __DIR__ . '/inc/functions.php';
arkan_session_start();
require_login();

$page_title = 'Profil';
$user = current_user();
if (!$user) { header('Location: belepes.php'); exit; }
$characters = get_my_characters();

$flash = $_SESSION['profile_flash'] ?? null;
$error = $_SESSION['profile_error'] ?? null;
unset($_SESSION['profile_flash'], $_SESSION['profile_error']);

require __DIR__ . '/inc/header.php';
?>
<section class="page-pad">
  <div class="container">
    <div class="section-header">
      <div class="eyebrow">Saját Panel</div>
      <h1 class="h1">Üdv, <span style="color:var(--primary);" class="neon-text"><?= e($user['login']) ?></span></h1>
    </div>

    <?php if (isset($_GET['registered'])): ?>
      <div class="alert success auto-dismiss"><i class="fa-solid fa-circle-check"></i> Sikeres regisztráció! Most már beléphetsz a játékba is.</div>
    <?php endif; ?>
    <?php if ($flash): ?><div class="alert success auto-dismiss"><?= e($flash) ?></div><?php endif; ?>
    <?php if ($error): ?><div class="alert error"><?= e($error) ?></div><?php endif; ?>

    <div class="profile-grid">
      <!-- Account info -->
      <div class="card" data-fade>
        <div class="profile-header">
          <h2 class="h3">Fiók adatok</h2>
          <span class="status-pill"><?= e($user['status'] ?? 'OK') ?></span>
        </div>
        <div class="profile-info">
          <div class="info-row"><div class="info-icon"><i class="fa-solid fa-user"></i></div><div class="info-meta"><div class="info-label">Login</div><div class="info-value"><?= e($user['login']) ?></div></div></div>
          <div class="info-row"><div class="info-icon"><i class="fa-solid fa-user"></i></div><div class="info-meta"><div class="info-label">Valódi név</div><div class="info-value"><?= e($user['real_name']) ?></div></div></div>
          <div class="info-row"><div class="info-icon"><i class="fa-solid fa-envelope"></i></div><div class="info-meta"><div class="info-label">Email</div><div class="info-value"><?= e($user['email']) ?></div></div></div>
          <div class="info-row"><div class="info-icon"><i class="fa-solid fa-id-card"></i></div><div class="info-meta"><div class="info-label">Személyi szám</div><div class="info-value"><?= e($user['social_id']) ?></div></div></div>
          <div class="info-row"><div class="info-icon"><i class="fa-solid fa-shield"></i></div><div class="info-meta"><div class="info-label">Szerepkör</div><div class="info-value"><?= ((int)$user['web_admin'] > 0) ? 'Adminisztrátor' : 'Játékos' ?></div></div></div>
          <div class="info-row"><div class="info-icon"><i class="fa-solid fa-calendar"></i></div><div class="info-meta"><div class="info-label">Regisztrálva</div><div class="info-value"><?= e(format_hu_date($user['create_time'])) ?></div></div></div>
        </div>
      </div>

      <!-- Coins -->
      <div class="card coins-card" data-fade>
        <div class="coin-header"><i class="fa-solid fa-coins"></i><span>Egyenleg</span></div>
        <div class="coin-pair">
          <div class="coin-tile">
            <div class="coin-tile-label">MD</div>
            <div class="coin-tile-value neon-text"><?= number_format((int)$user['coins'], 0, '.', ' ') ?></div>
            <div class="coin-tile-sub">Dragon Coin</div>
          </div>
          <div class="coin-tile purple">
            <div class="coin-tile-label">JD</div>
            <div class="coin-tile-value neon-text-purple"><?= number_format((int)$user['jcoins'], 0, '.', ' ') ?></div>
            <div class="coin-tile-sub">Jade Coin</div>
          </div>
        </div>
        <a href="rendeles.php" class="btn-payment btn-block"><i class="fa-solid fa-cart-shopping"></i> Coin Feltöltés (PayPal)</a>
      </div>

      <!-- Characters -->
      <div class="card" data-fade>
        <div class="card-icon-title"><i class="fa-solid fa-khanda"></i><h2 class="h3">Karaktereim</h2></div>
        <?php if (empty($characters)): ?>
          <p style="color:var(--text-muted);font-size:0.875rem;">Még nincs karaktered. Lépj be a játékba és hozz létre egyet!</p>
        <?php else: ?>
          <div class="characters-list">
            <?php foreach ($characters as $c): ?>
              <div class="character-row">
                <div class="character-info">
                  <div class="character-badge <?= class_color($c['char_class']) ?>"><?= e(mb_substr($c['char_class'], 0, 1)) ?></div>
                  <div>
                    <div style="color:#fff;font-weight:600;"><?= e($c['name']) ?></div>
                    <div class="<?= class_color($c['char_class']) ?>" style="font-size:0.75rem;"><?= e($c['char_class']) ?></div>
                  </div>
                </div>
                <div class="character-stats">
                  <div class="character-level">Lvl <?= (int)$c['level'] ?></div>
                  <div class="character-time"><?= (int)$c['playtime_hours'] ?>h játszva</div>
                </div>
              </div>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>
      </div>

      <!-- Change password -->
      <form method="post" action="profil_process.php" class="card" data-fade>
        <div class="card-icon-title"><i class="fa-solid fa-lock"></i><h2 class="h3">Jelszó módosítás</h2></div>
        <div class="field">
          <label class="field-label" for="old_password">Jelenlegi jelszó</label>
          <input class="field-input" style="padding-left:1rem;" type="password" id="old_password" name="old_password" required>
        </div>
        <div class="field">
          <label class="field-label" for="new_password">Új jelszó</label>
          <input class="field-input" style="padding-left:1rem;" type="password" id="new_password" name="new_password" required minlength="6">
        </div>
        <div class="field">
          <label class="field-label" for="confirm_new_password">Új jelszó megerősítése</label>
          <input class="field-input" style="padding-left:1rem;" type="password" id="confirm_new_password" name="confirm_new_password" required minlength="6">
        </div>
        <button type="submit" class="btn-payment btn-block"><i class="fa-solid fa-floppy-disk"></i> Mentés</button>
      </form>
    </div>
  </div>
</section>
<?php require __DIR__ . '/inc/footer.php'; ?>
