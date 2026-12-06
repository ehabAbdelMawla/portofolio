// Portfolio behaviour: projects bento, WhatsApp links, hero effects, light reveals.
(function () {
  var cfg = window.SITE_CONFIG || {};
  var projects = window.PROJECTS || [];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // 1. Projects bento from data/projects.js. The whole card links to repo (or live link).
  document.getElementById('project-grid').innerHTML = projects.slice(0, 10).map(function (p) {
    var href = p.link || p.repo;
    var tag = href ? 'a href="' + esc(href) + '" target="_blank" rel="noopener"' : 'div';
    var end = href ? 'a' : 'div';
    return '<' + tag + ' class="pc"><img src="assets/projects/' + esc(p.image) + '" alt="" loading="lazy">' +
      '<div class="body"><h4>' + esc(p.title) + (href ? '<span aria-hidden="true">↗</span>' : '') + '</h4>' +
      '<p>' + esc(p.description) + '</p><div class="tags">' + esc((p.tags || []).join(' · ')) + '</div></div></' + end + '>';
  }).join('');

  // 2. Profile photo with placeholder fallback
  var photo = document.getElementById('profile-photo');
  photo.onerror = function () { photo.onerror = null; photo.src = 'assets/profile-placeholder.svg'; };
  photo.src = cfg.profilePhoto || 'assets/profile-placeholder.svg';

  // 3. WhatsApp links (any element with data-wa)
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + cfg.whatsappNumber + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  // 4. Hero: rotating word
  var rotor = document.getElementById('rotor');
  var words = ['backends', 'APIs', 'auth flows', 'dashboards', 'products'];
  if (!reduce) {
    var wi = 0;
    setInterval(function () { wi = (wi + 1) % words.length; rotor.textContent = words[wi]; }, 2200);
  }

  // 5. Hero: typed terminal (facts only)
  var out = document.getElementById('term-out');
  var lines = [
    ['c', '$ '], ['', 'whoami\n'], ['', 'ehab-abdel-mawla\n'],
    ['c', '$ '], ['', 'cat stack.json\n'],
    ['', '{\n  '], ['k', '"backend"'], ['', ': ['], ['s', '"NestJS"'], ['', ', '], ['s', '"Node.js"'], ['', '],\n  '],
    ['k', '"frontend"'], ['', ': ['], ['s', '"Angular"'], ['', ', '], ['s', '"React"'], ['', '],\n  '],
    ['k', '"data"'], ['', ': ['], ['s', '"PostgreSQL"'], ['', '],\n  '],
    ['k', '"status"'], ['', ': '], ['s', '"available"'], ['', '\n}\n'], ['c', '$ ']
  ];
  function typeTerm() {
    var html = '', i = 0, j = 0;
    function esc2(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function tick() {
      if (i >= lines.length) { out.innerHTML = html + '<span class="caret"></span>'; return; }
      var seg = lines[i], txt = seg[1];
      j += 2;
      var shown = txt.slice(0, j);
      out.innerHTML = html + (seg[0] ? '<span class="' + seg[0] + '">' + esc2(shown) + '</span>' : esc2(shown)) + '<span class="caret"></span>';
      if (j >= txt.length) { html += seg[0] ? '<span class="' + seg[0] + '">' + esc2(txt) + '</span>' : esc2(txt); i++; j = 0; }
      setTimeout(tick, 28);
    }
    tick();
  }
  if (reduce) {
    out.innerHTML = lines.map(function (s) { return s[0] ? '<span class="' + s[0] + '">' + s[1] + '</span>' : s[1]; }).join('') + '<span class="caret"></span>';
  } else { typeTerm(); }

  // 6. Hero: soft light that follows the pointer (desktop only, one rAF per move)
  var hero = document.getElementById('hero');
  if (!reduce && window.matchMedia('(pointer:fine)').matches) {
    var pend = false, px = 0, py = 0;
    hero.addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; hero.style.setProperty('--mx', px + 'px'); hero.style.setProperty('--my', (py - hero.getBoundingClientRect().top) + 'px'); }); }
    }, { passive: true });
  }

  // 7. Section reveals (opacity + translate once) and progress bar
  var sections = document.querySelectorAll('.sec');
  if ('IntersectionObserver' in window && !reduce) {
    document.documentElement.classList.add('reveal-on');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }
  var bar = document.getElementById('progress-bar'), ticking = false;
  function update() { ticking = false; var m = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = 'scaleY(' + (m > 0 ? Math.min(1, window.scrollY / m) : 0) + ')'; }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
