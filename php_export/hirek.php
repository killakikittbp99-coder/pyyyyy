<?php
require_once __DIR__ . '/inc/functions.php';
$page_title = 'Hírek';
require __DIR__ . '/inc/header.php';
?>
<section class="page-pad">
  <div class="container">
    <div class="section-header">
      <div class="eyebrow">Hírközpont</div>
      <h1 class="h1">Minden, ami a <span style="color:var(--primary);" class="neon-text">szerveren</span> történik</h1>
    </div>
    <div style="display:flex;flex-direction:column;gap:2rem;">
      <?php foreach ($NEWS as $n): ?>
        <article class="card card-edge news-list-item" data-fade>
          <div class="news-list-image">
            <img src="<?= e($n['image']) ?>" alt="<?= e($n['title']) ?>" loading="lazy">
            <div class="news-category"><?= e($n['category']) ?></div>
          </div>
          <div>
            <div class="news-date"><i class="fa-solid fa-calendar"></i> <?= format_hu_date($n['published_at']) ?></div>
            <h2 class="h3 news-title" style="font-size:1.5rem;margin-bottom:0.75rem;"><?= e($n['title']) ?></h2>
            <div class="news-list-body"><?= nl2br(e($n['body'])) ?></div>
          </div>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>
<?php require __DIR__ . '/inc/footer.php'; ?>
