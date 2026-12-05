/* @ds-bundle: {"format":4,"namespace":"MooArmy","components":[]} */
/* MOO.ARMY motion helpers. Plain script, no dependencies. Assigns window.MooArmy. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COIN = "/_blob/f2b5160e9d82065411a90a640112b3bc";

  /* Split an element's text into letters that drop in with Stampede. */
  function stampede(el, opts) {
    opts = opts || {};
    var text = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-label", text);
    var i = 0;
    text.split("").forEach(function (ch) {
      var s = document.createElement("span");
      s.setAttribute("aria-hidden", "true");
      if (ch === " ") { s.innerHTML = "&nbsp;"; s.style.display = "inline-block"; }
      else {
        s.textContent = ch;
        s.className = "moo-stampede";
        s.style.setProperty("--i", String((opts.offset || 0) + i));
        s.style.setProperty("--tilt", (i % 2 ? 7 : -7) + "deg");
        i++;
      }
      el.appendChild(s);
    });
    return i;
  }

  /* Re-trigger a CSS animation on an element. */
  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* Count a number up with ease-herd. fmt(n) formats. */
  function countUp(el, to, opts) {
    opts = opts || {};
    var from = opts.from != null ? opts.from : parseFloat(el.dataset.v || "0") || 0;
    var dur = reduce ? 1 : opts.duration || 1200;
    var fmt = opts.format || function (n) { return Math.round(n).toLocaleString("en-US"); };
    var t0 = performance.now();
    el.dataset.v = String(to);
    if (el._raf) cancelAnimationFrame(el._raf);
    function ease(t) { return 1 - Math.pow(1 - t, 4); }
    (function tick(now) {
      var t = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(from + (to - from) * ease(t));
      if (t < 1) el._raf = requestAnimationFrame(tick);
    })(t0);
  }

  /* Pointer-reactive 3D tilt with a moving glare. Writes --rx --ry --gx --gy on el. */
  function tilt(el, max) {
    max = max || 12;
    if (reduce) return;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", ((x - 0.5) * 2 * max).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - y) * 2 * max).toFixed(2) + "deg");
      el.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
      el.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      el.classList.add("is-tilting");
    });
    el.addEventListener("pointerleave", function () {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.classList.remove("is-tilting");
    });
  }

  /* Coin burst: MOO coins erupt from a point, spin, fall with gravity. */
  var coinImg = new Image();
  coinImg.src = COIN;
  function burst(host, x, y, opts) {
    opts = opts || {};
    if (reduce) return;
    var c = host.querySelector("canvas.moo-burst");
    if (!c) {
      c = document.createElement("canvas");
      c.className = "moo-burst";
      c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:50";
      host.appendChild(c);
    }
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = host.clientWidth, H = host.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    var ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = opts.count || 46, parts = [];
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
      var v = 7 + Math.random() * 9;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 18 + Math.random() * 22, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, spin: Math.random() * 6, life: 0, spark: Math.random() < 0.35 });
    }
    var t0 = performance.now();
    function frame(now) {
      var dt = Math.min(2, (now - (frame.last || now)) / 16.7);
      frame.last = now;
      ctx.clearRect(0, 0, W, H);
      var alive = 0;
      parts.forEach(function (p) {
        p.vy += 0.42 * dt; p.vx *= 0.992; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.spin += 0.18 * dt; p.life += dt;
        if (p.y < H + 60) alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.spark) {
          ctx.globalAlpha = Math.max(0, 1 - p.life / 60);
          ctx.fillStyle = "#fcff54";
          ctx.rotate(p.r);
          ctx.fillRect(-2, -8, 4, 16); ctx.fillRect(-8, -2, 16, 4);
        } else {
          ctx.rotate(p.r);
          ctx.scale(Math.cos(p.spin), 1);
          ctx.drawImage(coinImg, -p.s / 2, -p.s / 2, p.s, p.s);
        }
        ctx.restore();
      });
      if (alive && now - t0 < 4000) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    }
    requestAnimationFrame(frame);
  }

  /* Reveal: add .is-in when an element scrolls into view (resting state is visible). */
  function reveal(els, cb) {
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { cb(e); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.35 });
    els.forEach(function (e) { io.observe(e); });
  }

  window.MooArmy = { stampede: stampede, replay: replay, countUp: countUp, tilt: tilt, burst: burst, reveal: reveal, reducedMotion: reduce, assets: { coin: COIN } };
})();
