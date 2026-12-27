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
          meltIn(meltDisp, 95, 0, 1700);
        }, 1150);
      }
    }
    requestAnimationFrame(frame);
  }


  /* ---------- melt animation (hero + work word) ---------- */
  var meltDisp = document.getElementById('meltDisp');
  var meltWorkDisp = document.getElementById('meltWorkDisp');

  function meltIn(disp, from, to, dur) {
    if (!disp || reduce) return;
    var t0 = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      disp.setAttribute('scale', String(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var workBig = document.querySelector('.work-big');
  if (workBig && 'IntersectionObserver' in window) {
    var workObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          meltIn(meltWorkDisp, 85, 0, 1500);
          workObs.disconnect();
        }
      });
    }, { threshold: 0.3 });
    workObs.observe(workBig);
  }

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
