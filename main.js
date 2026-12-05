/* Vedharth Poojari — portfolio interactions */
(function () {
  'use strict';
  var root = document.querySelector('.vp-root');
  if (!root) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- typing line ---- */
  var typedEl = root.querySelector('.typed');
  if (typedEl && !reduce) {
    var words = ['AI Creator', 'Web Developer', 'Power BI Analyst', 'Video Editor'];
    var wi = 0, ci = 0, del = false, hold = 0;
    typedEl.textContent = '';
    setInterval(function () {
      if (hold > 0) { hold--; return; }
      var w = words[wi];
      if (!del) {
        ci++;
        if (ci >= w.length) { del = true; hold = 24; }
      } else {
        ci--;
        if (ci <= 0) { del = false; wi = (wi + 1) % words.length; hold = 5; }
      }
      typedEl.textContent = w.slice(0, ci);
    }, 80);
  }

  /* ---- scroll reveals ---- */
  root.classList.add('js-anim');
  var revealEls = Array.prototype.slice.call(root.querySelectorAll('.reveal, .fade'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- background-word scroll parallax ---- */
  var bgWords = Array.prototype.slice.call(root.querySelectorAll('.bgword'));
  function onScroll() {
    if (reduce) return;
    var vh = window.innerHeight;
    bgWords.forEach(function (w) {
      var r = w.parentElement.getBoundingClientRect();
      var c = r.top + r.height / 2 - vh / 2;
      w.style.translate = '0px ' + (-c * 0.3).toFixed(1) + 'px';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---- everything below is for mouse users only ---- */
  if (!fine) return;
  root.classList.add('has-cursor');

  var dot = root.querySelector('.c-dot');
  var ring = root.querySelector('.c-ring');
  var spot = root.querySelector('.spot');
  var layers = Array.prototype.slice.call(root.querySelectorAll('[data-depth]'));
  var mags = Array.prototype.slice.call(root.querySelectorAll('.magnetic'));
  var mx = window.innerWidth / 2, my = window.innerHeight / 2, rx = mx, ry = my, sx = mx, sy = my;
  var mode = '';

  window.addEventListener('mousemove', function (e) {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    var t = e.target && e.target.closest ? e.target : null;
    var m = '';
    if (t) {
      if (t.closest('[data-cursor="view"]') && !t.closest('a')) m = 'view';
      else if (t.closest('.hero-name')) m = 'invert';
      else if (t.closest('a, button, .tilt, .glass-card, .thumb, .proj')) m = 'hover';
    }
    if (m !== mode) {
      ring.classList.remove('is-view', 'is-invert', 'is-hover');
      if (m) ring.classList.add('is-' + m);
      dot.classList.toggle('is-hidden', m === 'invert' || m === 'view');
      mode = m;
    }
    if (!reduce) {
      var cx = mx / window.innerWidth - 0.5, cy = my / window.innerHeight - 0.5;
      layers.forEach(function (l) {
        var d = parseFloat(l.getAttribute('data-depth')) || 0;
        l.style.translate = (cx * d).toFixed(1) + 'px ' + (cy * d * 0.6).toFixed(1) + 'px';
      });
    }
    mags.forEach(function (b) {
      var r = b.getBoundingClientRect();
      var bx = r.left + r.width / 2 - (b._tx || 0), by = r.top + r.height / 2 - (b._ty || 0);
      var dx = mx - bx, dy = my - by;
      var reach = Math.max(r.width, r.height) * 0.6 + 50;
      if (Math.hypot(dx, dy) < reach) { b._tx = dx * 0.3; b._ty = dy * 0.35; }
      else { b._tx = 0; b._ty = 0; }
      b.style.transition = 'translate .35s cubic-bezier(.2,.8,.2,1), background .3s, color .3s, box-shadow .3s, transform .35s';
      b.style.translate = b._tx.toFixed(1) + 'px ' + b._ty.toFixed(1) + 'px';
    });
  }, { passive: true });

  document.addEventListener('mouseleave', function () { ring.style.opacity = '0'; dot.style.opacity = '0'; });
  document.addEventListener('mouseenter', function () { ring.style.opacity = '1'; dot.style.opacity = '1'; });

  /* ---- tilt cards ---- */
  Array.prototype.slice.call(root.querySelectorAll('.tilt')).forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', ((0.5 - py) * 12).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });
    card.addEventListener('mouseleave', function () {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  /* ---- smooth follow loop ---- */
  (function loop() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    sx += (mx - sx) * 0.07; sy += (my - sy) * 0.07;
    ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
    spot.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
    requestAnimationFrame(loop);
  })();
})();
