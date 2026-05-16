<?php
require_once __DIR__ . '/inc/functions.php';
$page_title = 'Ranglista';
$rankings = get_top_rankings(100);
require __DIR__ . '/inc/header.php';
?>
<section class="page-pad">
  <div class="container">
    <div class="section-header">
      <div class="eyebrow">Karakter Ranglista</div>
      <h1 class="h1">A szerver <span style="color:var(--primary);" class="neon-text">legjobbjai</span></h1>
    </div>

    <div class="card card-glass ranking-wrap clip-angular" style="padding:0;overflow:hidden;">
      <div class="ranking-grid header">
        <div class="col-rank">#</div>
        <div class="col-name">Karakter</div>
        <div class="col-guild">Klán</div>
        <div class="col-level" style="text-align:center;">Szint</div>
        <div class="col-pk" style="text-align:right;">PK Pont</div>
      </div>
      <?php if (empty($rankings)): ?>
        <div style="padding:3rem;text-align:center;color:var(--text-muted);">Még nincs rangsorolt játékos.</div>
      <?php else: foreach ($rankings as $i => $p): ?>
        <div class="ranking-grid ranking-row">
          <div class="col-rank">
            <?php if ($i === 0): ?>
              <i class="fa-solid fa-crown rank-crown"></i>
            <?php else: ?>
              <span class="rank-num"><?= $p['rank'] < 10 ? '0' . $p['rank'] : $p['rank'] ?></span>
            <?php endif; ?>
          </div>
          <div class="col-name">
            <div class="char-name"><?= e($p['name']) ?></div>
            <div class="char-class-tag <?= class_color($p['char_class']) ?>"><?= e($p['char_class']) ?></div>
          </div>
          <div class="col-guild"><?= $p['guild'] ? e($p['guild']) : '—' ?></div>
          <div class="col-level"><?= (int)$p['level'] ?></div>
          <div class="col-pk"><?= number_format($p['pk_score'], 0, '.', ' ') ?></div>
        </div>
      <?php endforeach; endif; ?>
    </div>

    <div class="ranking-footer">
      <i class="fa-solid fa-trophy"></i>
      <span>Frissítve: <?= date('Y. m. d. H:i') ?></span>
    </div>
  </div>
</section>
<?php require __DIR__ . '/inc/footer.php'; ?>
