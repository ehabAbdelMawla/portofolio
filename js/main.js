// Portfolio behaviour: project cards, WhatsApp links, photo fallback,
// scroll reveals, current nav link, reading progress.
(function () {
  var cfg = window.SITE_CONFIG || {};
  var projects = window.PROJECTS || [];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // 1. Project cards. "client" entries are private work: no link, lock badge. The rest link to GitHub.
  function card(p) {
    var href = p.group !== 'client' && (p.link || p.repo);
    var open = href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener" class="pc">' : '<div class="pc">';
    var close = href ? '</a>' : '</div>';
    var foot = p.group === 'client'
      ? '<div class="priv"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3z"/></svg>Private client work, code not public</div>'
      : '<div class="tags">' + esc((p.tags || []).join(' · ')) + '</div>';
    return open + '<img src="assets/projects/' + esc(p.image) + '" alt="" loading="lazy">' +
      '<div class="body"><h4>' + esc(p.title) + (href ? '<span aria-hidden="true">↗</span>' : '') + '</h4>' +
      '<p>' + esc(p.description) + '</p>' + foot +
      (p.group === 'client' ? '<div class="tags">' + esc((p.tags || []).join(' · ')) + '</div>' : '') + '</div>' + close;
  }
  var clientGrid = document.getElementById('client-grid');
  var projectGrid = document.getElementById('project-grid');
  if (clientGrid) clientGrid.innerHTML = projects.filter(function (p) { return p.group === 'client'; }).map(card).join('');
  if (projectGrid) projectGrid.innerHTML = projects.filter(function (p) { return p.group !== 'client'; }).slice(0, 10).map(card).join('');

  // 2. Profile photo with placeholder fallback
  var photo = document.getElementById('profile-photo');
  if (photo) {
    photo.onerror = function () { photo.onerror = null; photo.src = 'assets/profile-placeholder.svg'; };
    photo.src = cfg.profilePhoto || 'assets/profile-placeholder.svg';
  }

  // 3. WhatsApp links (any element with data-wa)
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + cfg.whatsappNumber + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  // 4. Section reveals + current nav link, from scroll position in one rAF pass.
  // Position based, so a section can never stay hidden if the observer misses it.
  var sections = Array.prototype.slice.call(document.querySelectorAll('.sec'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var byId = {};
  navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var bar = document.getElementById('progress-bar');
  var last = 0, barQueued = false;

  function pass() {
    var vh = window.innerHeight;
    var active = null;
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i], r = s.getBoundingClientRect();
      if (!s.classList.contains('in') && r.top < vh * 0.94 && r.bottom > 0) s.classList.add('in');
      if (r.top <= vh * 0.45 && r.bottom > vh * 0.45) active = s.id;
    }
    if (navLinks.length) navLinks.forEach(function (a) { a.classList.toggle('active', a === byId[active]); });
  }

  function paintBar() {
    barQueued = false;
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
  }

  function onScroll() {
    var now = Date.now();
    if (now - last > 90) { last = now; pass(); }
    if (!barQueued) { barQueued = true; requestAnimationFrame(paintBar); }
  }

  if (!reduce) document.documentElement.classList.add('reveal-on');

  // IntersectionObserver is the primary trigger; the scroll pass is the safety net.
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  pass();
  paintBar();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { pass(); onScroll(); });
  window.addEventListener('load', function () { pass(); onScroll(); });
  setTimeout(pass, 400);
})();
