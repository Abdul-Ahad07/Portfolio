/* Abdul Ahad — Creative Developer portfolio */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };

  /* ---------- preloader ---------- */
  var preloader = $('#preloader');
  var preCount = $('#preCount');
  var preRing = $('#preRing');
  var preArc = document.querySelector('.pre-arc');
  var preHello = $('#preHello');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function runPreloader() {
    if (!preloader) { document.body.classList.add('loaded'); return; }
    if (reduce) { preloader.classList.add('done'); return; }

    var CIRC = 163;
    var t0 = performance.now();
    var DURATION = 2100;

    function frame(now) {
      var p = Math.min(1, (now - t0) / DURATION);
      var eased = 1 - Math.pow(1 - p, 2.2);
      var pct = Math.min(99, Math.round(eased * 100));

      preCount.textContent = pct + '%';
      if (preArc) preArc.style.strokeDashoffset = String(CIRC * (1 - p));

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        preCount.textContent = '100%';
        if (preArc) preArc.style.strokeDashoffset = '0';
        preloader.classList.add('hello');
        if (preHello) preHello.classList.add('show');

        setTimeout(function () {
          preloader.classList.add('done');
          document.body.classList.add('loaded');
        }, 1150);
      }
    }
    requestAnimationFrame(frame);
  }


  /* ---------- melt (zig-zag) animation: only when the cursor touches the word ---------- */
  var meltDisp = document.getElementById('meltDisp');
  var meltWorkDisp = document.getElementById('meltWorkDisp');
  var meltRaf = {};

  function meltTo(disp, key, from, to, dur) {
    if (!disp || reduce) return;
    if (meltRaf[key]) cancelAnimationFrame(meltRaf[key]);
    var t0 = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      disp.setAttribute('scale', String(from + (to - from) * e));
      if (p < 1) meltRaf[key] = requestAnimationFrame(frame);
    }
    meltRaf[key] = requestAnimationFrame(frame);
  }

  var heroBig = document.querySelector('.hero-big');
  var workBig = document.querySelector('.work-big');

  function meltOnHover(el, disp, key, from, dur) {
    if (!el || !disp) return;
    el.addEventListener('pointerenter', function () {
      meltTo(disp, key, from, 0, dur);
    });
  }
  meltOnHover(heroBig, meltDisp, 'hero', 95, 1200);
  meltOnHover(workBig, meltWorkDisp, 'work', 85, 1200);

  /* ---------- image hover: zoom at the cursor + colour ---------- */
  document.querySelectorAll('.wcard-img, .about-photo').forEach(function (box) {
    var img = box.querySelector('img');
    if (!img) return;

    box.addEventListener('pointerenter', function (e) {
      box.classList.add('zooming');
      setOrigin(e);
    });
    box.addEventListener('pointermove', setOrigin);
    box.addEventListener('pointerleave', function () {
      box.classList.remove('zooming');
      img.style.transformOrigin = '50% 50%';
    });

    function setOrigin(e) {
      var r = box.getBoundingClientRect();
      var x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      var y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
      img.style.transformOrigin = x.toFixed(1) + '% ' + y.toFixed(1) + '%';
    }
  });

  /* ---------- nav: dark after hero ---------- */
  var nav = $('#nav');
  var hero = $('#home');

  function onScroll() {
    if (!nav || !hero) return;
    var past = window.scrollY > hero.offsetHeight - 80;
    nav.classList.toggle('dark', past);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menuBtn');
  var navLinks = $('#navLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.textContent = open ? '✕' : '☰';
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.textContent = '☰';
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- active nav link ---------- */
  var sections = ['work', 'about', 'expertise', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var links = document.querySelectorAll('.nav-links a');

  if ('IntersectionObserver' in window && sections.length) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) {
          l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { secObs.observe(s); });
  }

  /* ---------- contact form -> WhatsApp ---------- */
  var form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#cName').value.trim();
      var email = $('#cEmail').value.trim();
      var msg = $('#cMsg').value.trim();
      if (!name || !email || !msg) return;

      var text = 'Hi Abdul Ahad, I\'m ' + name + '.\nEmail: ' + email + '\n\n' + msg;
      window.open('https://wa.me/923144005234?text=' + encodeURIComponent(text), '_blank', 'noopener');
      form.reset();
    });
  }

  /* ---------- footer year ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- go ---------- */
  if (document.readyState === 'complete') runPreloader();
  else window.addEventListener('load', runPreloader);
})();
