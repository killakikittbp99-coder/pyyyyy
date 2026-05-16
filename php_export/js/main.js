// Arkan2 PvP - minimal JS
(function () {
  // Mobile menu toggle
  var toggle = document.getElementById('navToggle');
  var menu   = document.getElementById('navMobile');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var isOpen = !menu.hasAttribute('hidden');
      if (isOpen) {
        menu.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
      } else {
        menu.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';
      }
    });
  }

  // Stagger fade-in for elements with [data-fade]
  var fades = document.querySelectorAll('[data-fade]');
  fades.forEach(function (el, i) {
    el.style.animationDelay = (i * 80) + 'ms';
    el.classList.add('fade-up');
  });

  // Auto-dismiss alerts after 6 seconds
  document.querySelectorAll('.alert.auto-dismiss').forEach(function (a) {
    setTimeout(function () { a.style.opacity = '0'; setTimeout(function () { a.remove(); }, 400); }, 6000);
  });

  // Copy-to-clipboard buttons (data-copy="text")
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var t = btn.getAttribute('data-copy');
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(t).then(function () {
        var old = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i>';
        setTimeout(function () { btn.innerHTML = old; }, 1500);
      });
    });
  });
})();
