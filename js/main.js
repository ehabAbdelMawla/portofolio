// Portfolio behaviour: project grid, WhatsApp links, scroll-driven section transitions.
(function () {
  var cfg = window.SITE_CONFIG || {};
  var projects = window.PROJECTS || [];

  // 1. Projects grid from data/projects.js
  var grid = document.getElementById('project-grid');
  grid.innerHTML = projects.slice(0, 10).map(function (p) {
    var links = '';
    if (p.link) links += '<a href="' + p.link + '" target="_blank" rel="noopener">Live</a>';
    if (p.repo) links += '<a href="' + p.repo + '" target="_blank" rel="noopener">Code</a>';
    return '<article class="pcard"><img src="assets/projects/' + p.image + '" alt="' + p.title + '" loading="lazy">' +
      '<h4>' + p.title + '</h4><p>' + p.description + '</p>' +
      '<div class="tags">' + (p.tags || []).join(' · ') + '</div>' +
      (links ? '<div class="acts">' + links + '</div>' : '') + '</article>';
  }).join('');

  // Profile photo with placeholder fallback
  var photo = document.getElementById('profile-photo');
  photo.onerror = function () { photo.onerror = null; photo.src = 'assets/profile-placeholder.svg'; };
  photo.src = cfg.profilePhoto || 'assets/profile-placeholder.svg';

  // 2. WhatsApp links (any element with data-wa)
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + cfg.whatsappNumber + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  // 3. Light section reveals. Native scrolling only: no scroll listeners doing layout work.
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var panels = document.querySelectorAll('.panel');
  var bar = document.getElementById('progress-bar');

  if ('IntersectionObserver' in window && !reduce.matches) {
    document.documentElement.classList.add('reveal-on');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    panels.forEach(function (p) { io.observe(p); });
  }

  // Progress bar: one cheap transform per animation frame.
  var ticking = false;
  function update() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleY(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();
