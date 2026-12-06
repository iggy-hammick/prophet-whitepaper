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
      var top = li.offsetTop;   // ignores the boxes' pop-up offset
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

  /* ---------- Our approach: pinned, and played by the scroll ----------
     When the heading and boxes reach the middle of the screen they pin there (.apx-pin-stage is sticky,
     and this script sets its top so it sits centred). The next stretch of scrolling (SCROLL px) grows a
     dotted arrow from just after "Our approach" to the right-hand end of the row of boxes, and each box
     fades up 16px as the arrowhead passes it. It's tied to the scroll, so scrolling back runs it in
     reverse. On a phone (boxes stacked) or with reduced motion, nothing pins: the boxes pop up in turn
     as they come into view. */
  var PIN = { scroll: 700, gap: 16 };   // px of scrolling to draw the arrow, px between the heading and the arrow
  var pin = document.querySelector('.apx-pin'), stage = pin && pin.querySelector('.apx-pin-stage');
  var stepsList = stage && stage.querySelector('.apx-steps'), kick = stage && stage.querySelector('.t1d-kick');
  var reduceNow = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (pin && stepsList && kick) {
    var arrow = document.createElement('div');
    arrow.className = 'apx-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = '<span class="apx-arrow-line"></span><svg class="apx-arrow-head" width="8" height="14" viewBox="0 0 8 14" fill="none"><path d="M1 1L7 7L1 13" stroke="currentColor" stroke-width="1.5"/></svg>';
    stage.appendChild(arrow);
    steps.forEach(function (li) { li.classList.add('will-pop'); });

    var geo = null, live = false;
    var stacked = function () { return getComputedStyle(stepsList).display === 'flex'; };
    var layoutPin = function () {
      live = !reduceNow && !stacked() && stage.offsetWidth > 0;
      pin.classList.toggle('is-pinned', live);
      if (!live) { pin.style.height = ''; stage.style.top = ''; geo = null; return; }
      var bar = document.querySelector('.top'), barH = bar && bar.offsetParent !== null ? bar.offsetHeight : 0;
      var h = stage.offsetHeight;
      stage.style.top = Math.max(barH + 16, barH + (window.innerHeight - barH - h) / 2) + 'px';   // centred in the space under the top bar
      pin.style.height = (h + PIN.scroll) + 'px';
      var range = document.createRange(); range.selectNodeContents(kick);   // the words, not the full-width paragraph
      var st = stage.getBoundingClientRect(), k = range.getBoundingClientRect(), l = stepsList.getBoundingClientRect();
      var x0 = k.right + PIN.gap - st.left;
      arrow.style.left = x0 + 'px';
      arrow.style.top = (k.top + k.height / 2 - st.top) + 'px';
      geo = { x0: x0, w: Math.max(0, l.right - st.left - x0), lefts: steps.map(function (li) { return li.getBoundingClientRect().left - st.left + 24; }) };
    };
    var update = function () {
      if (!live || !geo) return;
      var top = parseFloat(stage.style.top) || 0;
      var p = Math.max(0, Math.min(1, (top - pin.getBoundingClientRect().top) / PIN.scroll));   // 0 as it pins, 1 at the end of the stretch
      var w = geo.w * p;
      arrow.style.setProperty('--w', w.toFixed(1) + 'px');
      arrow.classList.toggle('is-drawn', w > 1);
      steps.forEach(function (li, i) { li.classList.toggle('is-pop', geo.x0 + w >= geo.lefts[i]); });
    };
    var refresh = function () { layoutPin(); update(); };

    // Phone layout or reduced motion: no pin, the boxes pop in turn when they come into view
    var fallbackIO = new IntersectionObserver(function (e) {
      if (live || !e[0].isIntersecting) return;
      steps.forEach(function (li, i) { setTimeout(function () { li.classList.add('is-pop'); }, reduceNow ? 0 : i * 120); });
    }, { threshold: [0.3] });
    fallbackIO.observe(stepsList);

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', refresh);
    window.addEventListener('hashchange', function () { setTimeout(refresh, 50); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) refresh(); }).observe(pin);
    refresh();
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
