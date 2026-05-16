<?php
require_once __DIR__ . '/inc/functions.php';
$page_title = 'Főoldal';

$stats    = get_server_stats();
$rankings = get_top_rankings(5);
require __DIR__ . '/inc/header.php';
?>

<!-- HERO -->
<section class="hero">
  <div class="hero-bg" style="background-image: url('<?= e(HERO_BG_IMAGE) ?>');"></div>
  <div class="hero-overlay"></div>
  <div class="scanlines" style="position:absolute;inset:0;opacity:0.4;"></div>

  <div class="hero-bracket tl"></div>
  <div class="hero-bracket tr"></div>
  <div class="hero-bracket bl"></div>
  <div class="hero-bracket br"></div>

  <div class="container">
    <div class="hero-content fade-up">
      <div class="eyebrow">Season 05 · Patch 05.08</div>
      <h1 class="h1-hero">ARKAN<span style="color:var(--primary);" class="neon-text">2</span><span class="hero-title-sub">PVP·LEGENDS·AWAIT</span></h1>
      <p class="lead" style="max-width:36rem;">Lépj be Arkan2 világába — a magyar Metin2 közösség legintenzívebb PvP szerverére. Egyedi kosztümök, 100% PvP fókusz, aktív rendezvények és valódi kihívás vár rád. A sárkány felébredt — készen állsz?</p>
      <div class="hero-cta">
        <a href="letoltes.php" class="btn-primary"><i class="fa-solid fa-download"></i> Letöltés <span class="mono" style="opacity:.7;">2.65GB</span></a>
        <a href="register.php" class="btn-secondary"><i class="fa-solid fa-user-plus"></i> Regisztráció</a>
      </div>
      <div class="hero-status">
        <span class="dot"></span>
        <span class="hero-status-text">Szerver Online · <?= (int)$stats['online_now'] ?> játékos online</span>
      </div>
    </div>
  </div>

  <div class="hero-scroll animate-float"><i class="fa-solid fa-chevron-down"></i></div>
</section>

<!-- STATS BAR -->
<section class="stats-bar">
  <div class="container">
    <div class="stats-grid">
      <div class="stats-cell"><div class="stats-value neon-text"><?= number_format($stats['registered_accounts'], 0, '.', ' ') ?></div><div class="stats-label">Regisztrált fiók</div></div>
      <div class="stats-cell"><div class="stats-value neon-text"><?= number_format($stats['total_characters'], 0, '.', ' ') ?></div><div class="stats-label">Karakter összesen</div></div>
      <div class="stats-cell"><div class="stats-value neon-text"><?= (int)$stats['online_now'] ?></div><div class="stats-label">Online most</div></div>
      <div class="stats-cell"><div class="stats-value neon-text"><?= (int)$stats['last_24h'] ?></div><div class="stats-label">24h aktív</div></div>
    </div>
  </div>
</section>

<!-- FEATURES -->
<section class="section-lg">
  <div class="container">
    <div class="section-header">
      <div class="eyebrow">Szerver Jellemzői</div>
      <h2 class="h2">Amit más szerverek <span style="color:var(--primary);" class="neon-text">nem</span> kínálnak</h2>
      <p class="lead">Évek tapasztalata, közösségi visszajelzések és a klasszikus Metin2 érték — mind egy szerveren.</p>
    </div>
    <div class="features-grid">
      <?php
      $features = [
        ['icon'=>'arrow-trend-up','value'=>'105','title'=>'Max Szint','desc'=>'Klasszikus szintrendszer P-szintekkel a végtelen progresszióért.','accent'=>'Lvl'],
        ['icon'=>'khanda','value'=>'ARENA','title'=>'100% PvP','desc'=>'Teljes PvP fókusz — minden zónában csata, dicsőség és véres ranglista.','accent'=>'Mode'],
        ['icon'=>'wand-sparkles','value'=>'200+','title'=>'Egyedi Kosztümök','desc'=>'Kézzel rajzolt, exkluzív kosztümök minden osztályhoz és minden eseményhez.','accent'=>'Skin'],
        ['icon'=>'calendar-days','value'=>'24/7','title'=>'Aktív Rendezvények','desc'=>'Heti GM események, klán háborúk, bossok és szezonális versenyek non-stop.','accent'=>'Live'],
      ];
      foreach ($features as $i => $f): ?>
        <div class="card card-edge card-glow" data-fade>
          <div class="feature-head">
            <div class="feature-icon"><i class="fa-solid fa-<?= e($f['icon']) ?>"></i></div>
            <div class="feature-accent"><?= e($f['accent']) ?> / 0<?= $i+1 ?></div>
          </div>
          <div class="feature-value"><?= e($f['value']) ?></div>
          <div class="feature-title"><?= e($f['title']) ?></div>
          <div class="feature-desc"><?= e($f['desc']) ?></div>
        </div>
      <?php endforeach; ?>
    </div>
    <div class="bonus-features">
      <div class="bonus-chip"><i class="fa-solid fa-shield-halved"></i> Anti-Cheat</div>
      <div class="bonus-chip"><i class="fa-solid fa-bolt"></i> Alacsony Ping</div>
    </div>
  </div>
</section>

<!-- RANKINGS -->
<section class="section-lg" style="background: linear-gradient(to bottom, transparent, rgba(10,13,20,0.4), transparent);">
  <div class="container">
    <div style="display:flex;flex-direction:column;gap:1.5rem;margin-bottom:3rem;" class="ranking-header">
      <div>
        <div class="eyebrow">Top 5 · Karakter Ranglista</div>
        <h2 class="h2">A legjobbak <span style="color:var(--primary);" class="neon-text">arénája</span></h2>
      </div>
      <a href="ranglista.php" style="color: var(--text-secondary); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.15em; display: inline-flex; align-items: center; gap: 0.5rem;">Teljes ranglista <i class="fa-solid fa-arrow-right"></i></a>
    </div>

    <div class="card card-glass ranking-wrap clip-angular" style="padding:0;overflow:hidden;">
      <div class="cyber-line"></div>
      <div class="ranking-grid header">
        <div class="col-rank">#</div>
        <div class="col-name">Karakter</div>
        <div class="col-guild">Klán</div>
        <div class="col-level" style="text-align:center;">Szint</div>
        <div class="col-pk" style="text-align:right;">PK Pont</div>
      </div>
      <?php foreach ($rankings as $i => $p): ?>
        <div class="ranking-grid ranking-row">
          <div class="col-rank">
            <?php if ($i === 0): ?>
              <i class="fa-solid fa-crown rank-crown"></i>
            <?php else: ?>
              <span class="rank-num">0<?= (int)$p['rank'] ?></span>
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
      <?php endforeach; ?>
    </div>

    <div class="ranking-footer">
      <i class="fa-solid fa-trophy"></i>
      <span>Frissítve: <?= date('Y. m. d.') ?></span>
    </div>
  </div>
</section>

<!-- NEWS -->
<section class="section-lg">
  <div class="container">
    <div class="section-header">
      <div class="eyebrow">Hírek · Események</div>
      <h2 class="h2">Friss hírek a <span style="color:var(--primary);" class="neon-text">frontról</span></h2>
    </div>
    <div class="news-grid">
      <?php foreach ($NEWS as $n): ?>
        <article class="card card-edge card-glow news-card">
          <div class="news-image">
            <img src="<?= e($n['image']) ?>" alt="<?= e($n['title']) ?>" loading="lazy">
            <div class="news-category"><?= e($n['category']) ?></div>
          </div>
          <div class="news-date"><i class="fa-solid fa-calendar"></i> <?= format_hu_date($n['published_at']) ?></div>
          <h3 class="news-title"><?= e($n['title']) ?></h3>
          <p class="news-excerpt"><?= e($n['excerpt']) ?></p>
          <a href="hirek.php" class="news-more">Bővebben <i class="fa-solid fa-arrow-right"></i></a>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<?php require __DIR__ . '/inc/footer.php'; ?>
