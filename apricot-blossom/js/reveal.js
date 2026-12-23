/*
 * Apricot Blossom - the Reveal: timing, sway of the tree, falling petals, and ignoring clicks meanwhile.
 * The Winner is decided and saved before play() is called; this only shows them.
 * Everything is timed by performance.now, so a throttled tab still ends in the right state.
 * Timings and keyframes come from the prototype.
 */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var stage = $('#stage'), bloom = $('#bloom'), glow = $('#glow'), canvas = $('#petals'), pen = canvas.getContext('2d');

  var seconds = 3, animate = true; // the two settings
  var EXTRA = 3;      // seconds the highest Rank shakes longer
  var COOLDOWN = 500; // ms after a Reveal during which clicks are still ignored

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function smooth(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }

  /* ---------- the timeline ---------- */
  var queue = [], timer = 0, running = false, quietUntil = 0;

  function busy() { return running || performance.now() < quietUntil; }

  /** Do everything now due. `late` is how many ms after its time a step runs. */
  function advance() {
    clearTimeout(timer);
    while (queue.length && queue[0].time <= performance.now()) {
      var step = queue.shift();
      step.run(performance.now() - step.time);
    }
    if (queue.length) timer = setTimeout(advance, queue[0].time - performance.now());
  }

  /** Starts an element animation that is already `late` ms along. */
  function move(element, frames, options, late) {
    element.animate(frames, options).currentTime = late;
  }

  function stopAnimations() {
    bloom.getAnimations({ subtree: true }).concat(glow.getAnimations()).forEach(function (a) { a.cancel(); });
  }

  /** participant: {name, id?}. opts: { highest: bool, done: called when the Winner should join the panel } */
  function play(participant, opts) {
    var highest = !!opts.highest;
    queue = [];
    running = true;

    function finish() {
      running = false;
      quietUntil = performance.now() + COOLDOWN;
      stage.classList.remove('busy', 'shaking');
      opts.done();
    }

    stage.classList.remove('cheer', 'shaking', 'top');
    glow.hidden = true;
    stopAnimations();
    if (!animate) {
      ABScene.show(participant);
      finish();
      return;
    }

    var start = performance.now(), length = (seconds + (highest ? EXTRA : 0)) * 1000;
    function at(ms, run) { queue.push({ time: start + ms, run: run }); }

    stage.classList.add('busy', 'shaking');
    if (highest) stage.classList.add('top');
    jolt = { start: start, length: length, strength: highest ? 1.5 : 1 };
    pour = { until: start + length + 400, rate: highest ? 270 : 170 };

    if (!bloom.hidden) { // the last Winner's blossom drops away, its name first so no petal crosses it
      move($('#name'), [{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }, 0);
      move(bloom, [{ opacity: 1, transform: 'translate(-50%,-50%)' }, { opacity: 0, transform: 'translate(-60%,20%) rotate(-35deg) scale(.7)' }],
        { duration: 450, easing: 'ease-in', fill: 'forwards' }, 0);
    }
    at(length - 200, function (late) {
      stopAnimations();
      ABScene.show(participant, true);
      move(bloom, [
        { transform: 'translate(-50%,-190%) rotate(-150deg) scale(.25)', opacity: 0 },
        { opacity: 1, offset: .12 },
        { transform: 'translate(-72%,-125%) rotate(-80deg) scale(.5)', offset: .38 },
        { transform: 'translate(-32%,-80%) rotate(-24deg) scale(.8)', offset: .72 },
        { transform: 'translate(-50%,-50%) rotate(0) scale(1)' }
      ], { duration: 1500, easing: 'ease-in-out' }, late);
    });
    at(length, function () { stage.classList.remove('shaking'); });
    at(length + 1350, function (late) {
      ABScene.show(participant);
      stage.classList.add('cheer');
      move($('#name'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.08)', offset: .6 }, { opacity: 1, transform: 'none' }],
        { duration: 420, easing: 'ease-out' }, late);
      if (late < 500) burst(highest ? 160 : 90);
      if (highest) {
        glow.hidden = false;
        move(glow, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5) rotate(0)' }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .8 },
          { opacity: 0, transform: 'translate(-50%,-50%) scale(1.1) rotate(70deg)' }], { duration: 3200, easing: 'ease-out', fill: 'forwards' }, late);
      }
    });
    if (highest) at(length + 1900, function (late) { if (late < 500) burst(130); });
    at(length + 2500, finish);
    at(length + 3100, function () { stage.classList.remove('cheer'); });
    advance();
  }

  // Anything clicked during a Reveal, or just after it, goes no further. Registered before every other listener.
  window.addEventListener('click', function (e) {
    if (!busy()) return;
    e.stopImmediatePropagation();
    e.preventDefault();
  }, true);
  document.addEventListener('visibilitychange', advance);

  /* ---------- the sway of tree and lanterns ---------- */
  // layer, share of the movement, seconds behind
  var SWAY = [['#back', 1, 0], ['#trunk', .35, 0], ['#mid', .8, .05], ['#front', 1.05, .09]];
  var jolt = null;

  /** 0..1 (a little more for the highest Rank): builds up from nothing and settles to nothing at any length. */
  function strength(s, length) {
    return smooth(s / .25) * smooth((length + .1 - s) / .6) * (.7 + .3 * Math.min(1, Math.max(0, s / length)));
  }

  function sway(now) {
    var env = 0, s = 0;
    if (jolt) {
      s = (now - jolt.start) / 1000;
      var length = jolt.length / 1000;
      if (s >= length + .1) jolt = null;
      else env = strength(s, length) * jolt.strength;
    }
    SWAY.forEach(function (layer) {
      var a = env * layer[1] * (1.25 * Math.sin((s - layer[2]) * 13) + .45 * Math.sin((s - layer[2]) * 21));
      $(layer[0]).style.transform = env ? 'translateX(' + (a * .9).toFixed(3) + '%) rotate(' + a.toFixed(3) + 'deg)' : '';
    });
    var calm = Math.max(0, 1 - env);
    Array.prototype.forEach.call(document.querySelectorAll('.hang'), function (hang, i) {
      var angle = 2.5 * Math.sin(now / 800 + i * 1.3) * calm + env * 15 * Math.sin(s * 9 + i * .5);
      hang.style.transform = 'rotate(' + angle.toFixed(2) + 'deg)';
    });
  }

  /* ---------- petals ---------- */
  var SHAPE = new Path2D('M0 10C-9 5 -11 -6 -5 -11Q0 -8 5 -11C11 -6 9 5 0 10Z');
  var COLORS = ['#ffd22e', '#ffe672', '#f7b512'];
  var GENTLE = 5.5, MOST = 650; // petals a second when idle; most in the air at once
  var petals = [], pour = null, owed = 0, last = 0;

  function petal(x, y, vx, vy) {
    if (petals.length >= MOST) return;
    petals.push({ x: x, y: y, vx: vx, vy: vy, size: rnd(.7, 1.35), turn: rnd(0, 6.3), spin: rnd(-1.6, 1.6), phase: rnd(0, 6.3), flutter: rnd(1.5, 3.2),
      color: COLORS[Math.floor(rnd(0, COLORS.length))] });
  }

  /** Petals flung out from around the name. */
  function burst(count) {
    var c = ABScene.nameCircle();
    for (var i = 0; i < count; i++) {
      var a = rnd(0, 6.283), v = rnd(200, 620);
      petal(c.x + Math.cos(a) * 120, c.y + Math.sin(a) * 120, Math.cos(a) * v, Math.sin(a) * v - 120);
    }
  }

  function fall(now) {
    var dt = Math.min(.05, Math.max(0, (now - last) / 1000));
    last = now;
    var d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(stage.clientWidth * d), h = Math.round(stage.clientHeight * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, w, h);

    var pouring = !!pour && now < pour.until;
    owed += dt * (pouring ? pour.rate : GENTLE);
    while (owed > 1) {
      owed--;
      var from = ABScene.petalStart();
      petal(from.x, from.y, rnd(-20, 20), rnd(40, 90));
    }
    petals = petals.filter(function (p) { return p.y < 930; });

    var view = ABScene.view();
    pen.save();
    // petals pass behind the name; no hole while none shows (not there, or faded out)
    if ($('#name').firstChild && +getComputedStyle($('#name')).opacity > 0) {
      var c = ABScene.nameCircle(), outside = new Path2D();
      outside.rect(0, 0, w, h);
      outside.arc((view.ox + c.x * view.S) * d, (view.oy + c.y * view.S) * d, c.r * view.S * d + 2, 0, 2 * Math.PI);
      pen.clip(outside, 'evenodd');
    }
    var drag = pouring ? 150 : 88;
    petals.forEach(function (p) {
      p.phase += dt * p.flutter;
      p.turn += p.spin * dt;
      p.vx += (Math.sin(p.phase) * 38 - 14 - p.vx) * dt * 1.8;
      p.vy += (drag * Math.sqrt(p.size) - p.vy) * dt * 1.6;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      var k = view.S * d * p.size * 1.15, cos = Math.cos(p.turn), sin = Math.sin(p.turn), flat = .35 + .65 * Math.abs(Math.cos(p.phase * .8));
      pen.setTransform(cos * k * flat, sin * k * flat, -sin * k, cos * k, (view.ox + p.x * view.S) * d, (view.oy + p.y * view.S) * d);
      pen.fillStyle = p.color;
      pen.fill(SHAPE);
    });
    pen.restore();
  }

  function frame() {
    advance();
    if (animate) {
      var now = performance.now();
      sway(now);
      fall(now);
    }
    requestAnimationFrame(frame);
  }

  /** Drop whatever the last Reveal still has going: steps, petals, glow, jumps, sway. Between Shakes only. */
  function reset() {
    queue = [];
    clearTimeout(timer);
    jolt = pour = null;
    petals = [];
    stage.classList.remove('cheer', 'top');
    glow.hidden = true;
    stopAnimations();
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    SWAY.forEach(function (layer) { $(layer[0]).style.transform = ''; });
    Array.prototype.forEach.call(document.querySelectorAll('.hang'), function (hang) { hang.style.transform = ''; });
  }

  /** reset(), and the name blossom goes too. */
  function takeDown() {
    ABScene.clear();
    reset();
  }

  /** Change either setting, between Shakes. options: { seconds: Shaking Time, animate: bool } */
  function set(options) {
    if (options.seconds !== undefined) seconds = options.seconds;
    if (options.animate === undefined) return;
    animate = !!options.animate;
    stage.classList.toggle('calm', !animate);
    if (!animate) reset();
  }

  window.ABReveal = { play: play, busy: busy, set: set, reset: reset, takeDown: takeDown };
  requestAnimationFrame(frame);
})();
