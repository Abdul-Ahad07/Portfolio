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


  /* ---------- cursor-driven melt: the word warps wherever the cursor is ---------- */
  var meltDisp = document.getElementById('meltDisp');
  var meltWorkDisp = document.getElementById('meltWorkDisp');
  var heroBig = document.querySelector('.hero-big');
  var workBig = document.querySelector('.work-big');

  var ptr = { x: -9999, y: -9999, active: false };

  window.addEventListener('pointermove', function (e) {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.active = true;
  }, { passive: true });
  window.addEventListener('pointerdown', function (e) {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.active = true;
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) {
      ptr.x = e.touches[0].clientX; ptr.y = e.touches[0].clientY; ptr.active = true;
    }
  }, { passive: true });
  window.addEventListener('touchend', function () { ptr.active = false; }, { passive: true });
  window.addEventListener('pointerleave', function () { ptr.active = false; });

  function splitLetters(el) {
    var text = (el.textContent || '').trim();
    el.textContent = '';
    var out = [];
    for (var i = 0; i < text.length; i++) {
      var sp = document.createElement('span');
      sp.className = 'ltr';
      sp.textContent = text.charAt(i);
      el.appendChild(sp);
      out.push(sp);
    }
    return out;
  }

  var heroLetters = heroBig ? splitLetters(heroBig) : [];
  var workLetters = workBig ? splitLetters(workBig) : [];

  function distToRect(r) {
    var cx = Math.max(r.left, Math.min(ptr.x, r.right));
    var cy = Math.max(r.top, Math.min(ptr.y, r.bottom));
    return Math.hypot(ptr.x - cx, ptr.y - cy);
  }

  function warpLetters(letters, radius) {
    for (var i = 0; i < letters.length; i++) {
      var l = letters[i];
      var r = l.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var d = Math.hypot(ptr.x - cx, ptr.y - cy);
      var f = Math.max(0, 1 - d / radius);
      if (f > 0.004) {
        var w = Math.min(1, f * 1.15);
        l.style.transform =
          'translateY(' + (-22 * w).toFixed(1) + 'px) ' +
          'scaleY(' + (1 + 0.55 * w).toFixed(3) + ') ' +
          'skewX(' + (9 * w).toFixed(2) + 'deg) ' +
          'rotate(' + (2.4 * w * (i % 2 ? 1 : -1)).toFixed(2) + 'deg)';
      } else if (l.style.transform) {
        l.style.transform = '';
      }
    }
  }

  function meltLoop() {
    requestAnimationFrame(meltLoop);
    if (reduce) return;

    var on = ptr.active;

    if (heroBig && meltDisp) {
      var hr = heroBig.getBoundingClientRect();
      var hf = on ? Math.max(0, 1 - distToRect(hr) / 300) : 0;
      meltDisp.setAttribute('scale', (hf * 95).toFixed(1));
      warpLetters(heroLetters, 260);
    }

    if (workBig && meltWorkDisp) {
      var wr = workBig.getBoundingClientRect();
      var wf = on ? Math.max(0, 1 - distToRect(wr) / 320) : 0;
      meltWorkDisp.setAttribute('scale', (wf * 85).toFixed(1));
      warpLetters(workLetters, 300);
    }
  }
  requestAnimationFrame(meltLoop);

  /* ---------- image: colour + zoom at the cursor point (mouse + touch) ---------- */
  document.querySelectorAll('.wcard-img, .about-photo').forEach(function (box) {
    var img = box.querySelector('img');
    if (!img) return;

    function setOrigin(clientX, clientY) {
      var r = box.getBoundingClientRect();
      var x = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
      var y = Math.max(0, Math.min(100, ((clientY - r.top) / r.height) * 100));
      img.style.transformOrigin = x.toFixed(1) + '% ' + y.toFixed(1) + '%';
    }
    function on(x, y) { box.classList.add('zooming'); setOrigin(x, y); }
    function off() {
      box.classList.remove('zooming');
      img.style.transformOrigin = '50% 50%';
    }

    box.addEventListener('pointerenter', function (e) { on(e.clientX, e.clientY); });
    box.addEventListener('pointermove', function (e) { on(e.clientX, e.clientY); });
    box.addEventListener('pointerleave', off);
    box.addEventListener('pointercancel', off);

    box.addEventListener('touchstart', function (e) {
      var t = e.touches[0]; if (t) on(t.clientX, t.clientY);
    }, { passive: true });
    box.addEventListener('touchmove', function (e) {
      var t = e.touches[0]; if (t) on(t.clientX, t.clientY);
    }, { passive: true });
    box.addEventListener('touchend', function () { setTimeout(off, 350); }, { passive: true });
    box.addEventListener('touchcancel', off);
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
