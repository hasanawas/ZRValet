(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Header state on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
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

  /* Scroll reveal */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* Count-up numbers */
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var end = +el.dataset.count, suffix = el.dataset.suffix || '', start = null, dur = 1600;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* Active nav link */
  var links = nav.querySelectorAll('a[href^="#"]:not(.btn)');
  var sections = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) so.observe(s); });
  }

  /* Clients carousel */
  var car = document.querySelector('.carousel');
  if (car) {
    var prev = document.querySelector('.cbtn[data-dir="-1"]');
    var next = document.querySelector('.cbtn[data-dir="1"]');
    var bar = document.querySelector('.progress span');
    function cardStep() {
      var c = car.querySelector('.client');
      return c ? c.getBoundingClientRect().width + 19 : 300;
    }
    function maxScroll() { return car.scrollWidth - car.clientWidth; }
    function update() {
      var max = maxScroll(), x = car.scrollLeft;
      var ratio = car.clientWidth / car.scrollWidth;
      bar.style.width = (ratio * 100) + '%';
      bar.style.left = (max > 0 ? (x / max) * (100 - ratio * 100) : 0) + '%';
      prev.disabled = x <= 4;
      next.disabled = x >= max - 4;
    }
    function go(dir) {
      var max = maxScroll();
      if (dir > 0 && car.scrollLeft >= max - 4) car.scrollTo({ left: 0 });
      else car.scrollBy({ left: dir * cardStep() });
    }
    prev.addEventListener('click', function () { go(-1); pause(); });
    next.addEventListener('click', function () { go(1); pause(); });
    car.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); pause(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); pause(); }
    });

    /* Mouse drag (touch uses native swipe) */
    var down = false, sx = 0, sl = 0, moved = false;
    car.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = car.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; car.classList.add('dragging'); }
      car.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      if (moved) {
        car.classList.remove('dragging');
        var step = cardStep();
        car.scrollTo({ left: Math.round(car.scrollLeft / step) * step });
      }
      pause();
    });

    /* Gentle autoplay, paused on interaction or when off-screen */
    var timer = null, visible = false, resumeAt = 0;
    function pause() { resumeAt = Date.now() + 8000; }
    function tick() {
      if (!visible || Date.now() < resumeAt || down || document.hidden) return;
      go(1);
    }
    if (!reduce) {
      timer = setInterval(tick, 3800);
      car.addEventListener('mouseenter', function () { resumeAt = Infinity; });
      car.addEventListener('mouseleave', function () { resumeAt = Date.now() + 2000; });
      car.addEventListener('touchstart', pause, { passive: true });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.4 }).observe(car);
      }
    }
    update();
  }
})();
