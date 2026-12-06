/* The "Next page" bars at the foot of each page (each .t1-next).

   A bar is pinned to the bottom of the screen behind the page, so it is technically "on screen" the
   whole time its page is open. It only really shows once the content above it has scrolled up past
   it, so that's when its arrow plays: .is-in is added the first time at least half the bar is
   uncovered. The motion is CSS (index.html). */
(function () {
  'use strict';
  var bars = [].slice.call(document.querySelectorAll('.t1-next'));
  if (!bars.length) return;

  // The intro has finished (or been cut short by a hover): from now on the circle simply rests in place
  function settle(bar) { bar.classList.add('is-settled'); }
  bars.forEach(function (bar) {
    bar.addEventListener('mouseenter', function () { if (bar.classList.contains('is-in')) settle(bar); });
    bar.addEventListener('focus', function () { if (bar.classList.contains('is-in')) settle(bar); });
  });

  function check() {
    bars.forEach(function (bar) {
      if (bar.classList.contains('is-in') || !bar.offsetWidth) return;
      var cover = bar.previousElementSibling, b = bar.getBoundingClientRect();
      var coveredTo = cover ? cover.getBoundingClientRect().bottom : -Infinity;   // the page above hides the bar down to here
      var shown = Math.min(b.bottom, window.innerHeight) - Math.max(b.top, coveredTo);
      if (shown >= b.height / 2) {
        bar.classList.add('is-in');
        setTimeout(function () { settle(bar); }, 3200);   // after the pop-in and the two nudges
      }
    });
  }
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
  window.addEventListener('hashchange', function () { setTimeout(check, 50); });
  check();
})();
