/* The 2027 Readiness seesaws on 01, 02 and 03 (each SVG in a .t1d-seesaw)

   It starts with the beam level and no dots. As the panel scrolls into view the
   three dots drop in one after another (about 20px), bounce and settle, then the
   beam tips to the balance index (data-index): negative leans left, positive
   leans right (on 01, towards Empathy and Efficiency). The motion itself is CSS
   (.is-in in index.html); this script works out the tilt and says when to play.

   It plays once per page load, the first time it scrolls into view. With reduced
   motion the dots and the tilt are simply there.

   Hovering a dot, or its name in the key (Exco, Other leadership, Teams), shows
   that score in a tooltip above the dot and underlines the name. Each seesaw
   works with the key in its own panel. */
(function () {
  'use strict';

  var SETTINGS = {
    maxTilt: 30,      // degrees at the end of the scale (index = ±data-of): matches the whitepaper's seesaws (+1.92 tips 4.2°, +3.15 tips 6.7°)
    minTilt: 1.5,     // any index that isn't zero tips at least this much, so a small lean is still visible (01's -0.19 would only be 0.4°)
    showAt: 0.6       // play once this much of the seesaw is on screen
  };

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  document.querySelectorAll('.t1d-seesaw').forEach(function (box, n) { seesaw(box, n); });

  function seesaw(box, n) {

  var index = parseFloat(box.getAttribute('data-index')) || 0;
  var of = parseFloat(box.getAttribute('data-of')) || 14;
  var deg = index === 0 ? 0 : Math.sign(index) * Math.max(SETTINGS.minTilt, Math.abs(index) / of * SETTINGS.maxTilt);
  // The beam pivots round the triangle's tip. In SVG a negative rotation is anticlockwise, so a negative
  // index puts the left (Empathy) end down and a positive one the right (Efficiency) end
  box.style.setProperty('--tilt', deg.toFixed(2) + 'deg');

  /* ---------- Tooltips: hover (or tab to) a dot or its name in the key ----------
     The name in the key underlines and the score shows above that dot, wherever the tilt has put it. */
  var legend = {};
  (box.closest('.t1d-panel') || document).querySelectorAll('.t1d-legend li[data-key]').forEach(function (li) { legend[li.getAttribute('data-key')] = li; });
  var tip = document.createElement('div');
  tip.className = 't1d-tip';
  tip.setAttribute('role', 'tooltip');
  tip.id = 'seesaw-tip-' + n;
  box.appendChild(tip);

  function show(key) {
    var dot = box.querySelector('.ss-dot[data-key="' + key + '"] circle'), li = legend[key];
    if (!dot || !li) return;
    var d = dot.getBoundingClientRect(), b = box.getBoundingClientRect();
    tip.textContent = li.textContent.trim();
    tip.style.setProperty('--tip', dot.getAttribute('fill'));   // the tooltip takes its dot's colour
    tip.style.left = (d.left + d.width / 2 - b.left).toFixed(1) + 'px';
    tip.style.top = (d.top - b.top).toFixed(1) + 'px';
    tip.classList.add('is-on');
    Object.keys(legend).forEach(function (k) { legend[k].classList.toggle('is-hot', k === key); });
    li.setAttribute('aria-describedby', tip.id);
  }
  function hide() {
    tip.classList.remove('is-on');
    Object.keys(legend).forEach(function (k) { legend[k].classList.remove('is-hot'); legend[k].removeAttribute('aria-describedby'); });
  }
  box.querySelectorAll('.ss-dot[data-key]').forEach(function (g) {
    g.addEventListener('mouseenter', function () { show(g.getAttribute('data-key')); });
    g.addEventListener('mouseleave', hide);
  });
  Object.keys(legend).forEach(function (k) {
    var li = legend[k];
    li.addEventListener('mouseenter', function () { show(k); });
    li.addEventListener('mouseleave', hide);
    li.addEventListener('focus', function () { show(k); });
    li.addEventListener('blur', hide);
  });

  if (reduce) { box.classList.add('is-in'); return; }

  var io = new IntersectionObserver(function (entries) {
    if (entries[0].intersectionRatio < SETTINGS.showAt) return;
    box.classList.add('is-in');
    io.disconnect();   // once only: it stays in its final pose after that
  }, { threshold: [SETTINGS.showAt] });
  io.observe(box);
  }

  window.PROPHET_SEESAW = { settings: SETTINGS };
})();
