(function () {
  'use strict';

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) { /* */ }

  function initReveal() {
    if (reduceMotion) {
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('reveal--visible');
      });
      return;
    }
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || !els.length) {
      els.forEach(function (el) {
        el.classList.add('reveal--visible');
      });
      return;
    }
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('reveal--visible');
            obs.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );
    els.forEach(function (el) {
      return obs.observe(el);
    });
  }

  function refreshReveal() {
    if (reduceMotion) return;
    if (!('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll('.reveal:not(.reveal--visible)');
    if (!els.length) return;
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('reveal--visible');
            obs.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );
    els.forEach(function (el) {
      obs.observe(el);
    });
  }

  function initHeader() {
    var h = document.querySelector('.header');
    if (!h) return;
    var onScroll = function () {
      var t = window.scrollY > 14;
      h.classList.toggle('header--scrolled', t);
      document.body.classList.toggle('header--compact', t);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function animateValue(el, end, duration, suffix) {
    if (reduceMotion) {
      el.textContent = end + (suffix || '');
      return;
    }
    var start = 0;
    var t0 = null;
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / duration);
      var cur = Math.round(start + (end - start) * (0.5 - Math.cos(p * Math.PI) / 2));
      el.textContent = cur + (suffix || '');
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initStats() {
    if (reduceMotion) {
      document.querySelectorAll('.stat__num').forEach(function (el) {
        var t = el.getAttribute('data-target');
        if (t != null) el.textContent = t + (el.getAttribute('data-suffix') || '');
      });
      return;
    }
    var nodes = document.querySelectorAll('.stat__num[data-target]');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (el) {
        el.textContent = el.getAttribute('data-target') + (el.getAttribute('data-suffix') || '');
      });
      return;
    }
    var done = new WeakSet();
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting || done.has(e.target)) return;
          done.add(e.target);
          var el = e.target;
          var end = parseFloat(el.getAttribute('data-target') || '0', 10);
          var suff = el.getAttribute('data-suffix') || '';
          var isFloat = el.getAttribute('data-float') === '1';
          if (isFloat) {
            var t0 = null;
            var from = 0;
            var dur = 1200;
            function fr(ts) {
              if (!t0) t0 = ts;
              var p = Math.min(1, (ts - t0) / dur);
              var v = from + (end - from) * (0.5 - Math.cos(p * Math.PI) / 2);
              el.textContent = (Math.round(v * 10) / 10) + suff;
              if (p < 1) requestAnimationFrame(fr);
            }
            requestAnimationFrame(fr);
          } else {
            animateValue(el, Math.round(end), 1100, suff);
          }
        });
      },
      { threshold: 0.3 }
    );
    nodes.forEach(function (n) {
      obs.observe(n);
    });
  }

  function initFaq() {
    document.querySelectorAll('.faq details').forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        document.querySelectorAll('.faq details[open]').forEach(function (o) {
          if (o !== d) o.removeAttribute('open');
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initHeader();
      initReveal();
      initStats();
      initFaq();
    });
  } else {
    initHeader();
    initReveal();
    initStats();
    initFaq();
  }

  window.ShanSonyAnimations = { refreshReveal: refreshReveal };
})();
