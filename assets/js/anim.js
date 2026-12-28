// Step-through animations. Each <figure class="anim" data-steps="N"> holds
// elements marked data-on="k" (shown from step k; data-off="m" hides again at m)
// and captions marked data-cap="k". Runs only while on screen.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = [];

  document.querySelectorAll('.anim').forEach(function (fig) {
    var steps = +fig.dataset.steps;
    var interval = +(fig.dataset.interval || 2600);
    var hold = +(fig.dataset.hold || 4200);
    var els = fig.querySelectorAll('[data-on]');
    var caps = fig.querySelectorAll('[data-cap]');
    var dots = fig.querySelector('.anim__dots');
    var btn = fig.querySelector('.anim__toggle');
    var step = 0, timer = null, visible = false, paused = false;

    if (dots) for (var i = 0; i < steps; i++) dots.appendChild(document.createElement('i'));

    function show(n) {
      step = n;
      fig.dataset.step = n;
      els.forEach(function (e) {
        var on = +e.dataset.on, off = e.dataset.off ? +e.dataset.off : 999;
        e.classList.toggle('is-on', n >= on && n < off);
        e.classList.toggle('is-now', n === on);
      });
      caps.forEach(function (c) { c.classList.toggle('is-on', +c.dataset.cap === n); });
      if (dots) Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('is-on', i < n); });
    }
    function tick() {
      timer = null;
      if (!visible || paused) return;
      var next = step >= steps ? 1 : step + 1;
      show(next);
      timer = setTimeout(tick, next === steps ? hold : interval);
    }
    function start() { if (!timer && visible && !paused) timer = setTimeout(tick, interval); }
    function stop() { clearTimeout(timer); timer = null; }

    all.push({ fig: fig, show: show, stop: function () { paused = true; stop(); }, steps: steps });
    fig.classList.add('anim--js');

    if (reduce) { paused = true; show(steps); if (btn) btn.hidden = true; return; }

    show(1);
    if (btn) btn.addEventListener('click', function () {
      paused = !paused;
      btn.textContent = paused ? 'Play' : 'Pause';
      if (paused) stop(); else start();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.35 }).observe(fig);
    } else { visible = true; start(); }
  });

  window.__anims = all;
})();
