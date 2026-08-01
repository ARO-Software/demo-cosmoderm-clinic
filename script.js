/* COSMODERM CLINICS — demo site behaviour
   Small, dependency-free, transform/opacity only. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduce = false;
  try {
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  /* ---------------------------------------------------------
     1. Scroll reveal — with hard guarantees that nothing can
        stay invisible (no IO support, IO never fires, JS error
        after this point, or a slow network all resolve to
        "everything visible").
     --------------------------------------------------------- */
  var revealables = [].slice.call(doc.querySelectorAll('.reveal'));

  function revealAll() {
    for (var i = 0; i < revealables.length; i++) {
      revealables[i].classList.add('is-in');
    }
  }

  if (reduce || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-in');
          io.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    revealables.forEach(function (el) { io.observe(el); });

    // Belt and braces: reveal anything still hidden shortly after load.
    window.addEventListener('load', function () {
      window.setTimeout(revealAll, 1200);
    });
    window.setTimeout(revealAll, 3000);
  }

  /* ---------------------------------------------------------
     2. Sticky header condenses after the hero starts moving.
     --------------------------------------------------------- */
  var header = doc.getElementById('siteHeader');
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      if (header) header.classList.toggle('is-stuck', window.pageYOffset > 48);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     3. Mobile drawer — driven purely by our own class, never
        the [hidden] attribute, so it can never paint over the
        hero on first load.
     --------------------------------------------------------- */
  var burger = doc.getElementById('burger');
  var drawer = doc.getElementById('drawer');

  function setDrawer(open) {
    if (!drawer || !burger) return;
    drawer.classList.toggle('is-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    root.classList.toggle('nav-open', open);
  }

  if (burger && drawer) {
    burger.addEventListener('click', function () {
      setDrawer(!drawer.classList.contains('is-open'));
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setDrawer(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setDrawer(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900) setDrawer(false);
    });
  }

  /* ---------------------------------------------------------
     4. Highlight today's row in the opening hours, using the
        clinic's own timezone rather than the visitor's.
     --------------------------------------------------------- */
  try {
    var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var jeddah = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Riyadh', weekday: 'long'
    }).format(new Date());
    var idx = names.indexOf(jeddah);
    if (idx > -1) {
      var row = doc.querySelector('.hours__row[data-day="' + idx + '"]');
      if (row) {
        row.classList.add('is-today');
        var tag = doc.createElement('span');
        tag.className = 'today-tag';
        tag.textContent = 'اليوم';
        var day = row.querySelector('.hours__day');
        if (day) day.appendChild(tag);
      }
    }
  } catch (e) {}
})();
