/* K9 Design – site script (vanilla JS, no dependencies)
   Header, menu, hero groom, trim lines, services explorer, before/after,
   photo strip + lightbox, quote form. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------------- header + active nav ---------------- */
  var header = $('[data-header]');
  var onScrollHeader = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  var navLinks = $$('[data-nav]');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['services', 'grooms', 'sarah', 'contact'].forEach(function (id) { var el = document.getElementById(id); if (el) secIO.observe(el); });
  }

  /* ---------------- mobile menu ---------------- */
  var menuBtn = $('[data-menu-btn]'), menu = $('[data-menu]'), menuIcon = $('[data-menu-icon]');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    menuIcon.setAttribute('d', open ? 'M6 6l12 12M18 6 6 18' : 'M4 8h16M4 16h16');
    if (open && !header.classList.contains('is-scrolled')) header.classList.add('is-scrolled');
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------------- generic drag slider (hero groom + before/after) ---------------- */
  function makeSlider(el, start, onChange) {
    var p = start, dragging = false;
    function set(v) {
      p = clamp(v, 0, 100);
      el.style.setProperty('--p', p + '%');
      el.setAttribute('aria-valuenow', Math.round(p));
      if (onChange) onChange(p);
    }
    function fromEvent(e) { var r = el.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; }
    el.addEventListener('pointerdown', function (e) {
      dragging = true; el.classList.add('dragging'); el.setPointerCapture(e.pointerId);
      el.dispatchEvent(new CustomEvent('grab')); set(fromEvent(e));
    });
    el.addEventListener('pointermove', function (e) { if (dragging) set(fromEvent(e)); });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { dragging = false; el.classList.remove('dragging'); }); });
    el.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 20 : 5;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { set(p - step); e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { set(p + step); e.preventDefault(); }
      if (e.key === 'Home') { set(0); e.preventDefault(); }
      if (e.key === 'End') { set(100); e.preventDefault(); }
      el.dispatchEvent(new CustomEvent('grab'));
    });
    set(start);
    return { set: set, get: function () { return p; } };
  }

  /* ---------------- hero: entrance + the first groom ---------------- */
  var groomEl = $('[data-groom]');
  var tagA = $('[data-tag-after]'), tagB = $('[data-tag-before]');
  var groom = makeSlider(groomEl, reduced ? 55 : 0, function (p) {
    tagA.style.opacity = p > 22 ? 1 : 0;
    tagB.style.opacity = p < 78 ? 1 : 0;
  });
  var userGrabbed = false;
  groomEl.addEventListener('grab', function () { userGrabbed = true; });

  function sweep(from, to, dur, done) {
    var t0 = null;
    function step(t) {
      if (userGrabbed) return;
      if (!t0) t0 = t;
      var k = clamp((t - t0) / dur, 0, 1);
      var e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; // ease-in-out
      groom.set(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    }
    requestAnimationFrame(step);
  }

  requestAnimationFrame(function () {
    $$('.hero-in, .disc-in').forEach(function (el) { el.classList.add('on'); });
    var pk = $('[data-pinked]'); if (pk) pk.classList.remove('pinked-in');
    if (!reduced) setTimeout(function () { sweep(0, 100, 1900, function () { setTimeout(function () { sweep(100, 55, 900); }, 450); }); }, 1100);
  });

  // gentle cursor parallax on the disc layers (fine pointers only)
  if (fine && !reduced) {
    var layers = $$('[data-parallax]'), hero = $('#top'), raf = 0, mx = 0, my = 0;
    hero.addEventListener('pointermove', function (e) {
      mx = e.clientX / window.innerWidth - .5; my = e.clientY / window.innerHeight - .5;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        layers.forEach(function (l) { var d = +l.getAttribute('data-parallax'); l.style.transform = 'translate(' + (mx * d * 2) + 'px,' + (my * d * 2) + 'px)'; });
      });
    });
  }

  /* ---------------- before / after cards ---------------- */
  $$('[data-ba]').forEach(function (el) { makeSlider(el, 50); });

  /* ---------------- trim lines: scruffy coat → neat zig-zag as the clipper passes ---------------- */
  var NS = 'http://www.w3.org/2000/svg';
  var trims = [];
  var stamp = $('[data-stamp]');
  var CLIPPER = '<svg viewBox="0 0 24 24" width="34" height="34" style="transform:rotate(90deg)"><g fill="#c4dc50" stroke="#1c1f14" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12v4.5H6z"/><path d="M8.5 8.5h7V18a3.5 3.5 0 0 1-7 0Z" fill="#fbfcf5"/><path d="M7.5 4V2.3M10 4V2.3M12.5 4V2.3M15 4V2.3M11 13h2" fill="none"/></g></svg>';
  var SNIP = '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M2 8c0-4 6-4 6-1s-4 2-4 0" fill="none" stroke="#6b7158" stroke-width="1.4" stroke-linecap="round"/></svg>';

  function rand(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  function buildTrim(host, idx) {
    var W = 1440, H = 64, mid = 32, isEnd = host.hasAttribute('data-end');
    var endX = isEnd ? W * 0.5 : W;
    var r = rand(idx * 977 + 13);
    // scruff: a looping, uneven prolate cycloid (long, tangled coat)
    var d = 'M0 ' + mid, t = 0, a = 7.5;
    while (true) {
      var b = 10 + r() * 5;
      var x = a * t - b * Math.sin(t), y = mid - b * Math.cos(t) * .7 + (r() - .5) * 1.2;
      d += ' L' + x.toFixed(1) + ' ' + y.toFixed(1);
      if (x > endX) break;
      t += 0.2;
    }
    // neat: two parallel zig-zags (the card border)
    var z1 = 'M0 ' + (mid - 6), z2 = 'M0 ' + (mid + 6), per = 28;
    for (var i = 1; i * per / 2 <= endX + per; i++) {
      var zx = i * per / 2, up = i % 2 === 1;
      z1 += ' L' + zx + ' ' + (up ? mid - 16 : mid - 4);
      z2 += ' L' + zx + ' ' + (up ? mid - 4 : mid + 8);
    }
    var id = 'trimclip' + idx;
    host.style.position = 'relative';
    host.innerHTML =
      '<svg class="trim" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="height:clamp(40px,4.4vw,64px)">' +
      '<defs><clipPath id="' + id + 'n"><rect x="0" y="-20" width="0" height="' + (H + 40) + '"/></clipPath>' +
      '<clipPath id="' + id + 's"><rect x="0" y="-20" width="' + W + '" height="' + (H + 40) + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + 's)"><path class="scruff" d="' + d + '" vector-effect="non-scaling-stroke"/></g>' +
      '<g clip-path="url(#' + id + 'n)"><path class="neat-a" d="' + z1 + '" vector-effect="non-scaling-stroke"/><path class="neat-b" d="' + z2 + '" vector-effect="non-scaling-stroke"/></g>' +
      '</svg><span class="pointer-events-none absolute top-1/2" style="transform:translate(-50%,-50%);left:0" data-clipper>' + CLIPPER + '</span>';
    var obj = {
      host: host, W: W, endFrac: endX / W, isEnd: isEnd,
      n: host.querySelector('#' + id + 'n rect'), s: host.querySelector('#' + id + 's rect'),
      clip: host.querySelector('[data-clipper]'), lastX: 0, p: -1
    };
    trims.push(obj);
  }
  $$('[data-trim]').forEach(buildTrim);

  function snip(t, xPx) {
    if (reduced || t.host.querySelectorAll('.snip').length > 5) return;
    var s = document.createElement('span');
    s.className = 'snip'; s.innerHTML = SNIP;
    s.style.left = (xPx - 8) + 'px'; s.style.top = '55%';
    s.style.setProperty('--dx', ((Math.random() - .5) * 24).toFixed(0) + 'px');
    t.host.appendChild(s);
    setTimeout(function () { s.remove(); }, 1400);
  }

  function updateTrims() {
    var vh = window.innerHeight;
    trims.forEach(function (t) {
      var rect = t.host.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > vh + 50) return;
      var p = reduced ? 1 : clamp((vh * 0.95 - rect.top) / (vh * 0.6), 0, 1);
      if (Math.abs(p - t.p) < 0.001) return;
      t.p = p;
      var x = p * t.W * t.endFrac;
      t.n.setAttribute('width', x);
      t.s.setAttribute('x', x); t.s.setAttribute('width', t.W - x);
      var xPx = p * t.endFrac * rect.width;
      t.clip.style.left = xPx + 'px';
      t.clip.style.opacity = (p > 0.995 && !t.isEnd) ? 0 : 1;
      if (xPx - t.lastX > 38) { snip(t, xPx); t.lastX = xPx; }
      if (xPx < t.lastX) t.lastX = xPx;
      if (t.isEnd && stamp) stamp.classList.toggle('on', p > 0.97);
    });
  }
  var trimRaf = 0;
  function queueTrims() { if (!trimRaf) trimRaf = requestAnimationFrame(function () { trimRaf = 0; updateTrims(); }); }
  window.addEventListener('scroll', queueTrims, { passive: true });
  window.addEventListener('resize', queueTrims);
  updateTrims();

  /* ---------------- services explorer ---------------- */
  var tabs = $$('[data-tab]');
  function selectTab(btn, focus) {
    tabs.forEach(function (b) {
      var on = b === btn;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(b.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on) { panel.classList.remove('svc-panel'); void panel.offsetWidth; panel.classList.add('svc-panel'); }
    });
    if (focus) btn.focus();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { selectTab(b); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  // "Book a dog groom" etc. preselect the form
  var serviceSelect = $('#f-service');
  $$('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { serviceSelect.value = a.getAttribute('data-pick'); serviceSelect.setAttribute('aria-invalid', 'false'); });
  });

  /* ---------------- photo strip + lightbox ---------------- */
  var strip = $('[data-strip]');
  var stripStep = function () { return Math.min(strip.clientWidth * .8, 640); };
  var prev = $('[data-strip-prev]'), next = $('[data-strip-next]');
  if (prev) prev.addEventListener('click', function () { strip.scrollBy({ left: -stripStep(), behavior: reduced ? 'auto' : 'smooth' }); });
  if (next) next.addEventListener('click', function () { strip.scrollBy({ left: stripStep(), behavior: reduced ? 'auto' : 'smooth' }); });

  var shots = $$('[data-lb]');
  var lb = $('[data-lightbox]'), lbImg = $('[data-lb-img]'), lbCap = $('[data-lb-cap]');
  var lbIndex = 0, lastFocus = null;
  function showLb(i) {
    lbIndex = (i + shots.length) % shots.length;
    var img = $('img', shots[lbIndex]);
    lbImg.style.opacity = 0;
    var src = img.getAttribute('src').replace('-sm.webp', '.webp');
    var tmp = new Image();
    tmp.onload = tmp.onerror = function () { lbImg.src = src; lbImg.alt = img.alt; lbImg.style.opacity = 1; };
    tmp.src = src;
    lbCap.textContent = $('.hand-note', shots[lbIndex]).textContent;
  }
  function openLb(i) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; showLb(i); $('[data-lb-close]').focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  shots.forEach(function (s, i) { s.addEventListener('click', function () { openLb(i); }); });
  $('[data-lb-close]').addEventListener('click', closeLb);
  $('[data-lb-prev]').addEventListener('click', function () { showLb(lbIndex - 1); });
  $('[data-lb-next]').addEventListener('click', function () { showLb(lbIndex + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
    if (e.key === 'ArrowRight') showLb(lbIndex + 1);
    if (e.key === 'Tab') { // keep focus inside
      var f = $$('button', lb).filter(function (b) { return b.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 45) showLb(lbIndex + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------------- reveals (used sparingly) ---------------- */
  if ('IntersectionObserver' in window && !reduced) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); rio.unobserve(e.target); } });
    }, { threshold: .2 });
    $$('.reveal').forEach(function (el) { rio.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('on'); }); }

  /* ---------------- quote form ---------------- */
  var form = $('[data-form]');
  function check(field) {
    var ok = field.checkValidity();
    field.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  $$('.field', form).forEach(function (f) {
    f.addEventListener('blur', function () { if (f.value || f.required) check(f); });
    f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') check(f); });
    f.addEventListener('change', function () { check(f); });
  });
  form.addEventListener('submit', function (e) {
    var fields = $$('.field', form), firstBad = null;
    fields.forEach(function (f) { if (!check(f) && !firstBad) firstBad = f; });
    if (firstBad) { e.preventDefault(); firstBad.focus(); return; }
    e.preventDefault();
    var btn = $('[data-submit]'), lbl = $('[data-submit-label]'), icon = $('[data-submit-icon]');
    btn.disabled = true; btn.style.opacity = .85;
    lbl.textContent = 'Sending…';
    icon.innerHTML = '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="30 60" stroke-linecap="round"/>';
    icon.setAttribute('viewBox', '0 0 24 24'); icon.classList.add('spin');
    if (stamp) { stamp.classList.remove('on'); void stamp.offsetWidth; stamp.classList.add('on'); }
    setTimeout(function () { form.submit(); }, reduced ? 0 : 650);
  });

  /* ---------------- mobile bar: step aside when the form is on screen ---------------- */
  var bar = $('[data-mobile-bar]');
  if (bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('hide', entries[0].isIntersecting);
    }, { threshold: .15 }).observe(form);
  }

  var y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();
