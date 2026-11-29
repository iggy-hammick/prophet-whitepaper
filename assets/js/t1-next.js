/* The "Next page" bars at the foot of 01, 02 and 03 (each .t1-next): the cover's spirograph, centred behind the text and cropped
   by the bar, with the same blue and coral dots travelling round it.
   Hovering the bar (or focusing the link) slows the dots to a stop; moving off speeds them up again.

   The spirograph's path is copied from the cover (#hero-lines) when the bar first comes on screen,
   so the artwork lives in one place. Dot size and speed are matched to the cover in screen pixels. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  var SETTINGS = {
    dots: 105,                         // as on the cover
    radius: 6.4,                       // px on screen at full size, as on the cover
    colours: ['#3D63DC', '#FF6767'],
    speed: [45, 200],                  // px per second, slowest and fastest dot, as on the cover
    drift: 0.35,                       // how much each dot's speed wanders
    easeTime: 0.45                     // seconds to slow to a stop, or get back up to speed
  };

  var source = document.querySelector('#hero-lines .hero27-spiro path');
  if (!source) return;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bars = [].map.call(document.querySelectorAll('.t1-next'), nextBar);
  window.PROPHET_NEXT_BARS = { settings: SETTINGS, bars: bars };

  function nextBar(bar) {

  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 't1-next-art');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  bar.insertBefore(svg, bar.firstChild);

  var path, layer, length = 0, dots = [], k = 1, time = 0, pace = 1, target = 1, ready = false;
  function rand(a, b) { return a + Math.random() * (b - a); }

  function init() {
    path = source.cloneNode(false);
    svg.appendChild(path);
    var b = path.getBBox();
    if (!b.width) { svg.removeChild(path); return false; }
    svg.setAttribute('viewBox', [b.x, b.y, b.width, b.height].map(function (n) { return n.toFixed(1); }).join(' '));
    layer = document.createElementNS(NS, 'g');
    svg.appendChild(layer);
    length = path.getTotalLength();
    for (var i = 0; i < SETTINGS.dots; i++) {
      var el = document.createElementNS(NS, 'circle');
      el.setAttribute('fill', SETTINGS.colours[Math.floor(Math.random() * SETTINGS.colours.length)]);
      layer.appendChild(el);
      dots.push({ el: el, at: Math.random() * length, speed: rand(SETTINGS.speed[0], SETTINGS.speed[1]), phase: Math.random() * Math.PI * 2, wobble: rand(0.15, 0.4) });
    }
    ready = true;
    measure();
    return true;
  }

  // Artwork units per screen pixel, so dots keep the cover's size and speed whatever the scale
  function measure() {
    if (!ready) return;
    var w = svg.getBoundingClientRect().width, vb = svg.viewBox.baseVal;
    var scale = Math.max(w / vb.width, svg.getBoundingClientRect().height / vb.height);   // "slice": the larger of the two
    k = scale ? 1 / scale : 1;
    dots.forEach(function (d) { d.el.setAttribute('r', (SETTINGS.radius * k).toFixed(2)); });
  }

  function draw() {
    dots.forEach(function (d) {
      var p = path.getPointAtLength(d.at);
      d.el.setAttribute('cx', p.x.toFixed(1));
      d.el.setAttribute('cy', p.y.toFixed(1));
    });
  }

  function step(dt) {
    time += dt;
    pace += (target - pace) * Math.min(1, dt * 4 / SETTINGS.easeTime);   // ease towards stopped or full speed
    if (Math.abs(target - pace) < 0.002) pace = target;
    dots.forEach(function (d) {
      var v = d.speed * (1 + SETTINGS.drift * Math.sin(time * d.wobble + d.phase)) * k * pace;
      d.at = (d.at + v * dt) % length;
    });
  }

  var running = false, visible = false, last = 0;
  function frame(now) {
    if (!running) return;
    step(Math.min(0.05, (now - last) / 1000 || 0));
    last = now;
    draw();
    requestAnimationFrame(frame);
  }
  function update() {
    if (visible && !ready && !init()) return;
    if (ready && !running) draw();
    var go = !reduceMotion && visible && !document.hidden && ready;
    if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    if (!go) running = false;
  }

  function stop() { target = 0; }
  function start() { target = 1; }
  bar.addEventListener('mouseenter', stop);
  bar.addEventListener('mouseleave', start);
  bar.addEventListener('focus', stop);
  bar.addEventListener('blur', start);

  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; update(); }).observe(bar);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('resize', function () { measure(); if (ready) draw(); });

  return { bar: bar, stop: stop, start: start, pace: function () { return pace; } };
  }
})();
