/* The blue progress line along the bottom of the top bar (.top-progress).

   It runs from the left edge to a dot in the middle of the current section's cell, and glides
   there (CSS transition) when you move to another page. */
(function () {
  'use strict';
  var bar = document.querySelector('.top'), line = bar && bar.querySelector('.top-progress'), nav = document.getElementById('top-nav');
  if (!bar || !line || !nav) return;

  var queued = false;
  function update() {
    queued = false;
    var cur = nav.querySelector('[aria-current]');
    if (!cur || !bar.offsetWidth) { line.style.setProperty('--p', '0px'); return; }
    var c = cur.getBoundingClientRect(), b = bar.getBoundingClientRect();
    line.style.setProperty('--p', (c.left - b.left + c.width / 2).toFixed(1) + 'px');
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }

  window.addEventListener('resize', queue);
  nav.addEventListener('scroll', queue, { passive: true });   // the nav scrolls sideways on narrow screens
  new MutationObserver(queue).observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  queue();
})();
