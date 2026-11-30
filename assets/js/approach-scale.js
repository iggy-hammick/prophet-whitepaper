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
