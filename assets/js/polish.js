/* ZR Valet — polish layer: progress bar, header tuck, headline masks, photo unveils, hero parallax. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Split section headlines into masked lines (by <br> or as one line) */
  document.querySelectorAll('.section-head h2, .contact h2, .cB h2').forEach(function (h) {
    if (h.querySelector('.ln')) return;
    var parts = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = parts.map(function (p, i) { return '<span class="ln" style="--i:' + i + '">' + p + '</span>'; }).join('');
    h.classList.add('hsp');
  });

  /* Number the first eyebrow of each main section */
  document.querySelectorAll('main > .section').forEach(function (sec) { var e = sec.querySelector('.eyebrow'); if (e) e.classList.add('num'); });

  /* Mark photos to unveil */
  document.querySelectorAll('.photo, .bdg .fr').forEach(function (el) {
    var t = el.tagName === 'IMG' ? el.parentElement : el;
    if (!t.classList.contains('tile')) t.classList.add('unveil');
  });

  /* Observe headlines and unveils (reveals are handled by main.js) */
  var targets = document.querySelectorAll('h2.hsp, .unveil');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* Scroll cue in the hero */
  var hero = document.querySelector('.hero');
  if (hero && !reduce) { var c = document.createElement('span'); c.className = 'cue'; c.setAttribute('aria-hidden', 'true'); hero.appendChild(c); }

  /* Progress bar, header tuck and hero parallax on one rAF loop */
  var bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  var header = document.querySelector('.site-header');
  var slides = document.querySelector('.hero .slides');
  var inner = document.querySelector('.hero-inner');
  var lastY = window.scrollY, ticking = false;
  function frame() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (header && !document.body.classList.contains('nav-open')) {
      if (y > lastY + 4 && y > 400) header.classList.add('tuck');
      else if (y < lastY - 4 || y < 200) header.classList.remove('tuck');
    }
    if (!reduce && hero && y < innerHeight * 1.2) {
      if (slides) slides.style.transform = 'translate3d(0,' + (y * .28) + 'px,0)';
      if (inner) { var k = Math.min(1, y / (innerHeight * .7)); inner.style.opacity = String(1 - k * .9); inner.style.transform = 'translate3d(0,' + (y * .12) + 'px,0)'; }
    }
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
})();

/* Photos fade in softly once they have loaded */
(function () {
  var imgs = document.querySelectorAll('main img:not(.slides img), .bdg img');
  Array.prototype.forEach.call(imgs, function (img) {
    if (img.complete && img.naturalWidth) return;
    img.classList.add('ld');
    function done() { img.classList.add('lin'); img.classList.remove('ld'); }
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
  /* Warm the next hero slide once the page is idle */
  var first = document.querySelector('.slides img.on');
  var after = first && first.nextElementSibling;
  if (after) setTimeout(function () { after.loading = 'eager'; }, 1500);
})();
