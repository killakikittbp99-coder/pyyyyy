<?php
require_once __DIR__ . '/inc/functions.php';
$page_title = 'Rendelés';
$current = current_user();
require __DIR__ . '/inc/header.php';
?>
<section class="page-pad">
  <div class="container">
    <div class="section-header center">
      <div class="eyebrow both">Rendelés · PayPal</div>
      <h1 class="h1">Tölts fel <span style="color:var(--primary);" class="neon-text">MD/JD</span> egyenleget</h1>
      <p class="lead">Válassz MD vagy JD csomagot az alábbi felületeken. A fizetés PayPal-on keresztül történik a <strong style="color:var(--primary);">vps4you.hu</strong> rendszerével — a coinok automatikusan jóváírásra kerülnek a fiókodon.</p>
    </div>

    <?php if ($current): ?>
      <div class="account-banner">
        <i class="fa-solid fa-shield"></i>
        <div style="flex:1;font-size:0.875rem;color:var(--text-secondary);">
          Bejelentkezve: <strong style="color:#fff;"><?= e($current['login']) ?></strong>
          <span style="display:none;" class="hide-sm"> — a fizetést írd a login nevedre, hogy a coinok a megfelelő fiókra kerüljenek.</span>
        </div>
        <div class="account-banner-balance">
          <div><div class="label">MD</div><div class="md"><?= number_format((int)$current['coins'], 0, '.', ' ') ?></div></div>
          <div><div class="label">JD</div><div class="jd"><?= number_format((int)$current['jcoins'], 0, '.', ' ') ?></div></div>
        </div>
      </div>
    <?php else: ?>
      <div class="alert warning" style="max-width:48rem;margin:0 auto 3rem;">
        <i class="fa-solid fa-circle-info"></i>
        A rendelés leadása előtt érdemes <a href="belepes.php">bejelentkezni</a>, hogy könnyebben megadhasd a login nevedet a fizetésnél.
      </div>
    <?php endif; ?>

    <div class="order-grid">
      <!-- MD -->
      <div class="card card-edge card-glow order-card">
        <div class="order-card-head">
          <div class="order-card-title">
            <div class="order-card-icon"><i class="fa-solid fa-coins"></i></div>
            <div>
              <div class="order-card-name">MD rendelés</div>
              <div class="order-card-sub">Dragon Coin</div>
            </div>
          </div>
          <div class="order-status">MD Duplázás Inaktív!</div>
        </div>
        <p class="order-card-desc">Az alábbi felületen tudsz MD-t rendelni PayPal segítségével.</p>
        <div class="order-widget">
          <script type="text/javascript" src="//vps4you.hu/sms.php?service=224429"></script>
        </div>
        <div class="order-trust"><i class="fa-solid fa-shield"></i> Biztonságos fizetés · PayPal · vps4you.hu</div>
      </div>

      <!-- JD -->
      <div class="card card-edge card-glow order-card jd">
        <div class="order-card-head">
          <div class="order-card-title">
            <div class="order-card-icon"><i class="fa-solid fa-wand-sparkles"></i></div>
            <div>
              <div class="order-card-name">JD rendelés</div>
              <div class="order-card-sub">Jade Coin</div>
            </div>
          </div>
          <div class="order-status">JD Duplázás Inaktív!</div>
        </div>
        <p class="order-card-desc">Az alábbi felületen tudsz JD-t rendelni PayPal segítségével.</p>
        <div class="order-widget">
          <script type="text/javascript" src="//vps4you.hu/sms.php?service=224413"></script>
        </div>
        <div class="order-trust"><i class="fa-solid fa-shield"></i> Biztonságos fizetés · PayPal · vps4you.hu</div>
      </div>
    </div>

    <div style="max-width:64rem;margin:5rem auto 0;">
      <h2 class="h2 text-center" style="font-size:2rem;margin-bottom:2.5rem;">Hogyan <span style="color:var(--primary);" class="neon-text">működik</span>?</h2>
      <div class="steps-grid">
        <?php
        $steps = [
          ['01','Jelentkezz be','Lépj be a weboldalra a játékos fiókoddal.'],
          ['02','Válassz csomagot','MD (Dragon Coin) vagy JD (Jade Coin) — válaszd ki a kívánt mennyiséget.'],
          ['03','Fizess PayPal-lal','A vps4you.hu felületén add meg a login nevedet és fizess PayPal-lal.'],
          ['04','Automatikus jóváírás','Pár percen belül a coinok megjelennek a fiókodon.'],
        ];
        foreach ($steps as $s): ?>
          <div class="step-card">
            <div class="step-num"><?= e($s[0]) ?></div>
            <div class="step-title"><?= e($s[1]) ?></div>
            <div class="step-desc"><?= e($s[2]) ?></div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>
</section>
<?php require __DIR__ . '/inc/footer.php'; ?>
