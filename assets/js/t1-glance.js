/* The At a glance charts on 01, 02 and 03 (each .t1d-chart).

   Each plays once, the first time it scrolls into view. The motion is CSS (.will-play / .is-in in
   index.html): the mean dots pop onto the -14 to +14 scale with their values fading in, then the
   effect-size bars grow out one after the other. Without JS, or with reduced motion, the charts
   are simply shown finished.

   The mean values sit just right of the highest dot. Where that would run them out of the panel
   (a big score, or a narrow screen), they move to the left of the lowest dot instead. */
(function () {
  'use strict';
  var charts = [].slice.call(document.querySelectorAll('.t1d-chart'));

  function placeValues() {
    charts.forEach(function (chart) {
      var bar = chart.querySelector('.t1d-meanbar'), val = chart.querySelector('.t1d-mean-val');
      if (!bar || !val) return;
      val.classList.remove('is-left');
      // They may run a little past the bar, as in the whitepaper, but never closer than 16px to the panel's edge
      var panel = chart.closest('.t1d-panel') || bar, edge = panel.getBoundingClientRect().right - 16;
      var b = bar.getBoundingClientRect(), v = val.getBoundingClientRect();
      if (b.width && v.right > edge) val.classList.add('is-left');
    });
  }
  placeValues();
  window.addEventListener('resize', placeValues);
  window.addEventListener('prophet:screen', function () { setTimeout(placeValues, 0); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeValues);

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SHOW_AT = 0.5;   // play once this much of a chart is on screen
  charts.forEach(function (chart) {
    chart.classList.add('will-play');
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) placeValues();
      if (entries[0].intersectionRatio < SHOW_AT) return;
      chart.classList.add('is-in');
      io.disconnect();   // once only, until the page is reloaded
    }, { threshold: [0, SHOW_AT] });
    io.observe(chart);
  });
})();
