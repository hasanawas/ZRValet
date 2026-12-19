(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* Year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Light / dark theme */
  var themeBtn = document.querySelector('.theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t, save) {
    root.setAttribute('data-theme', t);
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#070c17' : '#0a1222');
    if (save) { try { localStorage.setItem('zr-theme', t); } catch (e) {} }
  }
  applyTheme(root.getAttribute('data-theme') || 'light', false);
  themeBtn.addEventListener('click', function () {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });

  /* Header on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 60); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('nav-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Hero slideshow */
  var slides = document.querySelectorAll('.slides img');
  var dotsWrap = document.querySelector('.dots');
  var nowName = document.getElementById('now-name');
  var current = 0, slideTimer = null;
  function warm(img) { if (img && img.loading === 'lazy') img.loading = 'eager'; }
  function show(i) {
    var next = slides[(i + slides.length) % slides.length];
    warm(next);
    if (!next.complete) { next.addEventListener('load', function () { show(i); }, { once: true }); return; }
    slides[current].classList.remove('on');
    dotsWrap.children[current].classList.remove('on');
    dotsWrap.children[current].setAttribute('aria-selected', 'false');
    current = (i + slides.length) % slides.length;
    var img = slides[current];
    if (img.loading === 'lazy') img.loading = 'eager';
    img.classList.add('on');
    dotsWrap.children[current].classList.add('on');
    dotsWrap.children[current].setAttribute('aria-selected', 'true');
    warm(slides[(current + 1) % slides.length]);
    nowName.style.opacity = 0;
    setTimeout(function () { nowName.textContent = img.dataset.name; nowName.style.opacity = 1; }, 300);
  }
  Array.prototype.forEach.call(slides, function (img, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', 'Show ' + img.dataset.name);
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    if (i === 0) b.className = 'on';
    b.addEventListener('click', function () { show(i); restart(); });
    dotsWrap.appendChild(b);
  });
  function restart() {
    if (reduce) return;
    clearInterval(slideTimer);
    slideTimer = setInterval(function () { if (!document.hidden) show(current + 1); }, 5500);
  }
  restart();

  /* Scroll reveal */
  var reveals = document.querySelectorAll('.reveal');
  if (hasIO && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* Count-up numbers */
  function countUp(el) {
    var end = +el.dataset.count, suffix = el.dataset.suffix || '', start = null;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / 1500, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (hasIO && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-count]').forEach(function (el) { co.observe(el); });
  }

  /* Active nav link */
  var links = nav.querySelectorAll('a[href^="#"]');
  if (hasIO) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) so.observe(s); });
  }

  /* Client filters */
  var filterBtns = document.querySelectorAll('.filters button');
  var mosaic = document.querySelector('.mosaic');
  var tiles = mosaic.querySelectorAll('.tile');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      filterBtns.forEach(function (b) { b.classList.toggle('on', b === btn); });
      mosaic.classList.toggle('filtered', f !== 'all');
      tiles.forEach(function (t) {
        var show = f === 'all' || t.dataset.type === f;
        t.classList.toggle('hide', !show);
        if (show && !reduce) {
          t.style.opacity = 0; t.style.transform = 'scale(.96)';
          requestAnimationFrame(function () { requestAnimationFrame(function () { t.style.opacity = ''; t.style.transform = ''; }); });
        }
      });
    });
  });
})();
