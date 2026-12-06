/* About the index: the readiness scale seesaws (#apx-scale)

   Not pinned: like the seesaws on the tension pages, they play once, the first
   time the row scrolls into view. Stretched goes first, then Precarious, then
   Poised, a moment apart. Each one's name and line fade up above it as the
   seesaw fades in, its ball drops and bounces, then the beam leans to where the ball is.

   The motion itself is CSS (.apx-rate.is-in in index.html), the same as the
   tension seesaws; this script only says when each one starts. With reduced
   motion they're simply there. */
(function () {
  'use strict';

  /* ---------- Our approach boxes: line the body copy up ----------
     A subheading can wrap to more lines than its neighbours. Every subheading in the same row of
     boxes is given the height of the tallest, so the body copy starts level across the row. */
  var steps = [].slice.call(document.querySelectorAll('.apx-steps li'));
  function levelSteps() {
    var subs = steps.map(function (li) { return li.querySelector('.apx-sub'); });
    subs.forEach(function (s) { if (s) s.style.minHeight = ''; });
    var rows = {};
    steps.forEach(function (li, i) {
      if (!subs[i] || !li.offsetWidth) return;
      var top = Math.round(li.getBoundingClientRect().top);
      (rows[top] = rows[top] || []).push(subs[i]);
    });
    Object.keys(rows).forEach(function (k) {
      var tallest = Math.max.apply(null, rows[k].map(function (s) { return s.getBoundingClientRect().height; }));
      rows[k].forEach(function (s) { s.style.minHeight = tallest + 'px'; });
    });
  }
  if (steps.length) {
    levelSteps();
    window.addEventListener('resize', levelSteps);
    window.addEventListener('hashchange', function () { setTimeout(levelSteps, 0); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(levelSteps);
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) levelSteps(); }).observe(steps[0]);
  }

  var row = document.querySelector('#apx-scale .apx-rscale');
  if (!row) return;
  var rates = [].slice.call(row.querySelectorAll('.apx-rate'));

  /* ---------- Settings to play with ---------- */
  var SETTINGS = {
    showAt: 0.6,      // play once this much of the row is on screen (as on the tension pages)
    stagger: 700      // ms between one seesaw starting and the next
  };

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  function play() {
    rates.forEach(function (el, i) { setTimeout(function () { el.classList.add('is-in'); }, reduce ? 0 : i * SETTINGS.stagger); });
  }
  if (reduce) { play(); return; }

  var io = new IntersectionObserver(function (entries) {
    if (entries[0].intersectionRatio < SETTINGS.showAt) return;
    play();
    io.disconnect();   // once only: they stay in their final pose after that
  }, { threshold: [SETTINGS.showAt] });
  io.observe(row);

  // Handy for tweaking from the browser console, and for testing
  window.PROPHET_APPROACH_SCALE = { settings: SETTINGS, play: play };
})();
