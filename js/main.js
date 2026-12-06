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

  // 3. Scroll-driven transitions
  var stack = document.getElementById('stack');
  var panels = Array.prototype.slice.call(stack.querySelectorAll('.panel'));
  var bar = document.getElementById('progress-bar');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ticking = false;

  function mode() {
    // Sticky stacking only when each section fits on screen. Otherwise sections scroll normally
    // and just rise/fade in (works on small touch screens).
    var vh = window.innerHeight;
    var stacked = !reduce.matches;
    panels.forEach(function (p) { p.classList.remove('tall'); });
    stack.classList.toggle('is-stack', stacked);
    if (stacked) panels.forEach(function (p) { if (p.scrollHeight > vh + 2) p.classList.add('tall'); });
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY;
    var max = document.documentElement.scrollHeight - vh;
    bar.style.height = (max > 0 ? Math.min(100, y / max * 100) : 0) + '%';
    if (reduce.matches) return;
    panels.forEach(function (p, i) {
      var next = panels[i + 1];
      var sticky = stack.classList.contains('is-stack') && !p.classList.contains('tall');
      if (sticky && next) {
        // progress 0..1 while the next section slides over this one
        var t = 1 - Math.max(0, Math.min(1, next.getBoundingClientRect().top / vh));
        p.style.transform = 'scale(' + (1 - 0.1 * t) + ')';
        p.style.filter = 'brightness(' + (1 - 0.55 * t) + ')';
      } else {
        p.style.transform = ''; p.style.filter = '';
      }
      // rise-in for sections that scroll normally (also the mobile path)
      var r = p.getBoundingClientRect();
      if (!sticky && i > 0) {
        var e = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.5)));
        p.firstElementChild.style.opacity = 0.25 + 0.75 * e;
        p.firstElementChild.style.transform = 'translateY(' + (1 - e) * 36 + 'px)';
      } else if (i > 0) {
        p.firstElementChild.style.opacity = ''; p.firstElementChild.style.transform = '';
      }
    });
  }

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  function relayout() { mode(); update(); }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', relayout);
  if (reduce.addEventListener) reduce.addEventListener('change', relayout);
  window.addEventListener('load', relayout);
  relayout();
})();
