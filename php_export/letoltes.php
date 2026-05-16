<?php
require_once __DIR__ . '/inc/functions.php';
$page_title = 'Letöltés';
require __DIR__ . '/inc/header.php';
?>
<section class="page-pad">
  <div class="container">
    <div class="section-header center">
      <div class="eyebrow both">Letöltés · v05.08</div>
      <h1 class="h1">Töltsd le a <span style="color:var(--primary);" class="neon-text">kliensed</span></h1>
      <p class="lead">Válassz egy letöltési forrást az alábbiak közül. A patcher folyamatosan naprakészen tartja a játékod.</p>
    </div>

    <div class="downloads-grid">
      <?php foreach ($DOWNLOADS as $d):
        $icon = $d['id']==='patcher' ? 'wrench' : ($d['id']==='drive' ? 'cloud' : 'hard-drive'); ?>
        <div class="card card-edge card-glow" data-fade style="display:flex;flex-direction:column;">
          <div class="dl-head">
            <div class="dl-icon"><i class="fa-solid fa-<?= e($icon) ?>"></i></div>
            <div class="dl-version">
              <div class="mono">Verzió</div>
              <div class="mono value"><?= e($d['version']) ?></div>
            </div>
          </div>
          <h3 class="h3" style="font-size:1.5rem;"><?= e($d['title']) ?></h3>
          <div class="dl-meta">
            <span class="provider"><?= e($d['provider']) ?></span>
            <span class="dot">·</span>
            <span class="size"><?= e($d['size']) ?></span>
          </div>
          <p class="dl-desc"><?= e($d['description']) ?></p>
          <a href="<?= e($d['url']) ?>" target="_blank" rel="noopener" class="btn-payment">
            <i class="fa-solid fa-download"></i> Letöltés <i class="fa-solid fa-up-right-from-square" style="font-size:0.65rem;opacity:0.6;"></i>
          </a>
        </div>
      <?php endforeach; ?>
    </div>

    <div class="install-help">
      <div class="eyebrow">Telepítés</div>
      <p class="lead" style="font-size:0.875rem;">Töltsd le a klienst, csomagold ki egy mappába, majd futtasd a metin2client.exe fájlt. A Patcher segítségével mindig naprakész maradsz a friss tartalmakkal.</p>
    </div>
  </div>
</section>
<?php require __DIR__ . '/inc/footer.php'; ?>
