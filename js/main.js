// Portfolio behaviour: project cards, WhatsApp links, photo fallback,
// staggered scroll reveals, sliding nav marker, hero parallax, pointer tilt
// on project cards, reading progress, plus the pointer glow, magnetic CTA,
// heading mask reveals, stat counters and tech marquee.
(function () {
  var cfg = window.SITE_CONFIG || {};
  var projects = window.PROJECTS || [];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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

  // 4. Reveal order. Each child of a group gets its index in --i, so the CSS
  // can stagger the entrance without a rule per item.
  ['.wrap > .fade', '.wrap.wide > .fade', '.featured', '.bento', '.skill-groups',
   '.exp-grid', '.about-grid', '.bullets', '.chips', '.links'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty('--i', String(i));
      });
    });
  });

  // 5. Section reveals + current nav link, from scroll position in one rAF pass.
  // Position based, so a section can never stay hidden if the observer misses it.
  var sections = Array.prototype.slice.call(document.querySelectorAll('.sec'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var nav = document.querySelector('.nav');
  var indicator = document.querySelector('.nav-ind');
  var byId = {};
  navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var bar = document.getElementById('progress-bar');
  var hero = document.getElementById('hero');
  var heroMain = document.querySelector('.hero-main');
  var last = 0, frameQueued = false;

  function moveIndicator() {
    if (!indicator) return;
    var active = null;
    navLinks.forEach(function (a) { if (a.classList.contains('active')) active = a; });
    if (!active) { indicator.style.opacity = '0'; return; }
    indicator.style.opacity = '1';
    indicator.style.width = active.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + active.offsetLeft + 'px)';
  }

  function pass() {
    var vh = window.innerHeight;
    var active = null;
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i], r = s.getBoundingClientRect();
      if (!s.classList.contains('in') && r.top < vh * 0.94 && r.bottom > 0) { s.classList.add('in'); countUp(s); }
      if (r.top <= vh * 0.45 && r.bottom > vh * 0.45) active = s.id;
    }
    if (navLinks.length) navLinks.forEach(function (a) { a.classList.toggle('active', a === byId[active]); });
    moveIndicator();
  }

  function paintBar() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
  }

  // Hero drifts up a little and dims as it leaves. Transform and opacity only.
  function paintHero() {
    if (reduce || !hero || !heroMain) return;
    var y = window.scrollY || 0;
    var h = hero.offsetHeight || 1;
    var p = Math.min(1, Math.max(0, y / (h * 0.85)));
    heroMain.style.transform = 'translate3d(0,' + (-20 * p).toFixed(1) + 'px,0)';
    heroMain.style.opacity = p > 0.01 ? (1 - p * 0.35).toFixed(3) : '';
  }

  function paintNav() {
    if (nav) nav.classList.toggle('scrolled', (window.scrollY || 0) > 8);
  }

  function onScroll() {
    var now = Date.now();
    if (now - last > 90) { last = now; pass(); }
    if (!frameQueued) {
      frameQueued = true;
      requestAnimationFrame(function () { frameQueued = false; paintBar(); paintHero(); paintNav(); });
    }
  }

  if (!reduce) document.documentElement.classList.add('reveal-on');

  // IntersectionObserver is the primary trigger; the scroll pass is the safety net.
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  // 6. Project cards lean towards the pointer, and the sheen follows it.
  if (finePointer && !reduce) {
    document.querySelectorAll('.pc').forEach(function (el) {
      var raf = 0, rx = 0, ry = 0;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        rx = (0.5 - py) * 3; ry = (px - 0.5) * 3;
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        if (!raf) raf = requestAnimationFrame(function () {
          raf = 0;
          el.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
        });
      });
      el.addEventListener('pointerleave', function () {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        el.style.transform = '';
      });
    });
  }

  // 7. Section headings rise out of a mask instead of fading.
  document.querySelectorAll('.head h2').forEach(function (h) {
    if (h.querySelector('.h-in')) return;
    var inner = document.createElement('span');
    inner.className = 'h-in';
    while (h.firstChild) inner.appendChild(h.firstChild);
    h.appendChild(inner);
  });

  // 8. The marquee only animates while it is on screen.
  (function () {
    var strip = document.querySelector('.marquee');
    var track = document.querySelector('.mq-track');
    if (!strip || !track || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { track.classList.toggle('paused', !e.isIntersecting); });
    }, { rootMargin: '160px' }).observe(strip);
  })();

  // 9. Stat numbers count up once, when the band scrolls into view.
  function countUp(root) {
    var nums = root.querySelectorAll('[data-count]');
    Array.prototype.forEach.call(nums, function (el) {
      if (el.getAttribute('data-done')) return;
      el.setAttribute('data-done', '1');
      var to = parseInt(el.getAttribute('data-count'), 10) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduce) { el.textContent = to + suffix; return; }
      var start = 0, dur = 1150;
      requestAnimationFrame(function step(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      });
    });
  }

  // 10. A soft glow that trails the pointer across the hero. Fine pointers only.
  var glow = document.querySelector('.hero-glow');
  if (glow && finePointer && !reduce) {
    var gx = 0, gy = 0, gQueued = false, gOn = false;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      gx = e.clientX - r.left;
      gy = e.clientY - r.top;
      if (!gOn) { gOn = true; glow.style.opacity = '1'; }
      if (gQueued) return;
      gQueued = true;
      requestAnimationFrame(function () {
        gQueued = false;
        glow.style.transform = 'translate3d(' + gx.toFixed(0) + 'px,' + gy.toFixed(0) + 'px,0)';
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { gOn = false; glow.style.opacity = '0'; });
  }

  // 11. The primary CTA leans a few pixels towards the pointer.
  if (finePointer && !reduce) {
    document.querySelectorAll('.btn.solid').forEach(function (b) {
      var raf = 0;
      b.classList.add('magnet');
      b.addEventListener('pointermove', function (e) {
        if (raf) return;
        var r = b.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        raf = requestAnimationFrame(function () {
          raf = 0;
          b.style.transform = 'translate3d(' + (dx * 12).toFixed(1) + 'px,' + (dy * 9).toFixed(1) + 'px,0)';
        });
      });
      b.addEventListener('pointerleave', function () {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        b.style.transform = '';
      });
    });
  }

  pass();
  paintBar();
  paintNav();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { pass(); onScroll(); });
  window.addEventListener('load', function () { pass(); onScroll(); });
  setTimeout(pass, 400);
})();
