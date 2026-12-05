/* MOO.ARMY homepage behavior. Depends on js/moo.js (window.MooArmy). */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     CONFIG: every presale figure lives here. Wire these to the contract
     or API in development; nothing below hard-codes a price.
  ------------------------------------------------------------------ */
  var CONFIG = {
    demo: true,                       // true = wallet + buy are simulated (no transactions)
    round: 1, rounds: 10,
    listing: 0.05, multiple: "10X",
    price: 0.005, next: 0.0065,
    sold: 200000, capUsd: 150000, filled: 70,
    roundEnds: Date.now() + (((2 * 24 + 14) * 60 + 37) * 60 + 12) * 1000,
    goldClaimed: 1, goldTotal: 500, goldSoldOut: false,
    minUsd: 25,
    tiers: [[250, 5, "BRONZE+"], [500, 7.5, "SILVER+"], [1000, 10, "GOLD+"], [2500, 15, "PLATINUM+"], [10000, 20, "DIAMOND"], [25000, 30, "DIAMOND"], [50000, 50, "DIAMOND"]],
    autoApr: 55
  };

  var M = window.MooArmy || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return Math.round(n).toLocaleString("en-US"); };
  var money = function (n) { return "$" + Number(n).toLocaleString("en-US"); };
  var short = function (n) { return n >= 1000 ? "$" + (n / 1000) + "K" : "$" + n; };
  var reduce = !!M.reducedMotion;

  /* ---------------- toast ---------------- */
  var toastT;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  /* ---------------- header ---------------- */
  var hdr = $("#hdr");
  function onScroll() { hdr.classList.toggle("is-solid", window.scrollY > 20); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var flag = $("#winFlag");
  for (var i = 0; i < 6; i++) {
    var d = document.createElement("span");
    d.className = "dollar"; d.textContent = "$";
    d.style.left = (8 + i * 15) + "%";
    d.style.animationDuration = (2.2 + (i % 3) * 0.7) + "s";
    d.style.animationDelay = (i * 0.45) + "s";
    flag.appendChild(d);
  }

  var ecoBtn = $("#ecoBtn"), ecoMenu = $("#ecoMenu");
  function eco(open) { ecoBtn.setAttribute("aria-expanded", open); ecoMenu.hidden = !open; }
  ecoBtn.addEventListener("click", function (e) { e.stopPropagation(); eco(ecoMenu.hidden); });
  ecoMenu.addEventListener("click", function (e) { if (e.target.closest("a")) eco(false); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".dd")) eco(false); });

  var burger = $("#burger"), drawer = $("#drawer");
  function menu(open) { burger.setAttribute("aria-expanded", open); drawer.hidden = !open; document.body.style.overflow = open ? "hidden" : ""; }
  burger.addEventListener("click", function () { menu(drawer.hidden); });
  drawer.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });

  /* active link while scrolling */
  var navLinks = $$(".nav .lk[href^='#']");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var id = x.target.id === "top" ? "#top" : "#" + x.target.id;
        navLinks.forEach(function (a) { a.classList.toggle("cur", a.getAttribute("href") === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "how", "roadmap", "tokenomics", "faq"].forEach(function (id) { var el = document.getElementById(id); el && spy.observe(el); });
  }

  /* ---------------- hero: Stampede + dust ---------------- */
  var hero = $(".hero"), offset = 0;
  $$("[data-split]").forEach(function (el) { offset += M.stampede ? M.stampede(el, { offset: offset }) + 2 : 0; });
  if (!reduce) {
    $$(".hero .moo-stampede").forEach(function (s, i) {
      if (i % 3) return;
      setTimeout(function () {
        var r = s.getBoundingClientRect(), h = hero.getBoundingClientRect();
        var d = document.createElement("span"); d.className = "dust";
        d.style.left = (r.left - h.left + r.width / 2 - 30) + "px";
        d.style.top = (r.bottom - h.top - 14) + "px";
        hero.appendChild(d); setTimeout(function () { d.remove(); }, 800);
      }, i * 55 + 360);
    });
  }

  /* ---------------- sound: a synthesized moo ---------------- */
  var ctx;
  function moo() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var t = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "sawtooth"; o2.type = "square";
      o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(118, t + 0.25); o.frequency.linearRampToValueAtTime(96, t + 1.1);
      o2.frequency.setValueAtTime(75, t); o2.frequency.linearRampToValueAtTime(48, t + 1.1);
      f.type = "lowpass"; f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(1100, t + 0.35); f.frequency.linearRampToValueAtTime(320, t + 1.2); f.Q.value = 7;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.12); g.gain.setValueAtTime(0.32, t + 0.8); g.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(ctx.destination);
      o.start(t); o2.start(t); o.stop(t + 1.35); o2.stop(t + 1.35);
    } catch (e) { /* audio unavailable */ }
  }
  var soundOn = false;
  $("#sound").addEventListener("click", function () {
    soundOn = !soundOn; this.setAttribute("aria-pressed", soundOn);
    if (soundOn) moo();
  });

  /* ---------------- tilt ---------------- */
  $$("[data-tilt], .c9").forEach(function (el) { M.tilt && M.tilt(el, el.classList.contains("c9") ? 6 : 10); });

  /* ---------------- presale window ---------------- */
  $$("[data-c]").forEach(function (el) {
    var k = el.dataset.c, v = {
      round: CONFIG.round, rounds: CONFIG.rounds, listing: "$" + CONFIG.listing, multiple: CONFIG.multiple,
      price: "$" + CONFIG.price.toFixed(4), next: "$" + CONFIG.next.toFixed(4),
      step: "+" + Math.round((CONFIG.next / CONFIG.price - 1) * 100) + "%", cap: short(CONFIG.capUsd)
    }[k];
    if (v != null) el.textContent = v;
  });
  if (CONFIG.round >= 7) $("#pw").classList.add("is-race");
  $("#claimed").textContent = CONFIG.goldClaimed;

  var GRENADE = "assets/hero/grenade-emerald.webp";
  var tiersEl = $("#tiers");
  CONFIG.tiers.forEach(function (t) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "tier"; b.dataset.v = t[0];
    b.innerHTML = '<img src="' + GRENADE + '" alt="" /><b>' + short(t[0]) + '</b><small>+' + t[1] + '%</small>';
    b.setAttribute("aria-label", money(t[0]) + " and up: plus " + t[1] + " percent bonus");
    tiersEl.appendChild(b);
  });
  var tierBtns = $$(".tier", tiersEl), lastLevel = -1;
  function level(v) { var l = -1; CONFIG.tiers.forEach(function (t, i) { if (v >= t[0]) l = i; }); return l; }
  var pay = $("#pay");
  function amount() { return parseFloat(String(pay.value).replace(/[^0-9.]/g, "")) || 0; }

  function update(animate) {
    var v = amount(), base = v / CONFIG.price, l = level(v), pct = l >= 0 ? CONFIG.tiers[l][1] : 0, bonus = base * pct / 100;
    M.countUp ? M.countUp($("#get"), base + bonus, { duration: 600, format: fmt }) : ($("#get").textContent = fmt(base + bonus));
    var bEl = $("#bonus");
    if (pct) {
      bEl.className = "bonus";
      bEl.innerHTML = '<svg><use href="#i-gift" /></svg>Your bonus: +' + fmt(bonus) + ' $MOO (+' + pct + '%)';
      if (l !== lastLevel && M.replay) M.replay(bEl, "pop");
    } else {
      bEl.className = "bonus zero";
      bEl.textContent = v > 0 ? (v < CONFIG.minUsd ? "Minimum purchase is $" + CONFIG.minUsd : "Add " + money(Math.ceil(CONFIG.tiers[0][0] - v)) + " more to unlock a +5% bonus") : "Bonuses start at $250";
    }
    tierBtns.forEach(function (b, i) {
      var on = i <= l;
      if (on && !b.classList.contains("on") && animate && M.replay) {
        setTimeout(function () { M.replay(b, "charge"); }, Math.max(0, i - (lastLevel + 1)) * 70);
      }
      b.classList.toggle("on", on); b.classList.toggle("top", i === l);
    });
    lastLevel = l;

    var up = $("#upsell"), t = $("#upT"), html;
    if (CONFIG.goldSoldOut) {
      up.classList.add("upsell--stake");
      html = 'BUY $MOO → <em>' + CONFIG.autoApr + '% APR</em> AUTO-STAKE';
    } else {
      var n = Math.floor(v / 500);
      if (v <= 0) html = 'BUY <em>$500</em> IN TOKENS → GET <em>1 NFT</em>';
      else if (n < 1) html = 'ADD <em>' + money(Math.ceil(500 - v)) + '</em> MORE → GET <em>1 NFT</em>';
      else html = 'YOU UNLOCK <em>' + n + ' GOLD NFT' + (n > 1 ? 'S' : '') + '</em>';
    }
    if (t.innerHTML !== html) { t.innerHTML = html; M.replay && M.replay(up, "swap"); }
  }
  pay.addEventListener("input", function () { update(true); });
  $$(".presets button, .tier").forEach(function (b) { b.addEventListener("click", function () { pay.value = b.dataset.v; update(true); }); });
  $("#upsell").addEventListener("click", function (e) { e.preventDefault(); pay.value = (Math.floor(amount() / 500) + 1) * 500; update(true); });
  update(false);

  /* countdown */
  var prev = {};
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function clock() {
    var left = Math.max(0, Math.floor((CONFIG.roundEnds - Date.now()) / 1000));
    var p = { cd: Math.floor(left / 86400), ch: Math.floor(left % 86400 / 3600), cm: Math.floor(left % 3600 / 60), cs: left % 60 };
    Object.keys(p).forEach(function (k) {
      var el = document.getElementById(k), v = pad(p[k]);
      if (prev[k] !== v) { el.textContent = v; if (prev[k] && M.replay) M.replay(el, "flip"); prev[k] = v; }
    });
  }
  clock(); setInterval(clock, 1000);

  /* round progress fills once, after the hero lands */
  setTimeout(function () {
    $("#fill").style.width = CONFIG.filled + "%";
    $("#bar").setAttribute("aria-valuenow", CONFIG.filled);
    M.countUp ? M.countUp($("#pct"), CONFIG.filled, { duration: 1200 }) : ($("#pct").textContent = CONFIG.filled);
    M.countUp ? M.countUp($("#sold"), CONFIG.sold, { duration: 1400, format: fmt }) : ($("#sold").textContent = fmt(CONFIG.sold));
    lastLevel = -1; tierBtns.forEach(function (b) { b.classList.remove("on"); }); update(true);
  }, 900);

  /* ---------------- wallet (simulated in demo mode) ---------------- */
  var connected = false, purchases = [];
  function setWallet(on) {
    connected = on;
    $$("[data-wallet-label]").forEach(function (el) {
      var inDash = el.closest("#mDash");
      el.textContent = inDash ? (on ? "DISCONNECT" : "CONNECT") : (on ? "0x7a3…c91e" : "CONNECT WALLET");
    });
    $$("#mDash [data-connect]").forEach(function (b) { b.querySelector(".moo-btn__blade").style.background = on ? "var(--_live)" : ""; b.querySelector(".moo-btn__tile").style.background = on ? "var(--_live)" : ""; });
    $$("#mRef [data-connect]").forEach(function (b) { b.hidden = on; });
    $("#pwConnect").hidden = on; $("#buyBtn").hidden = !on;
    $("#refLink").textContent = on ? "https://moo.army/?ref=0x7a3c91e" : "Connect your wallet to get your referral link.";
    $("#copyRef").disabled = !on;
    renderDash();
  }
  $$("[data-connect]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (connected && b.closest("#mDash")) { setWallet(false); toast("Wallet disconnected."); return; }
      if (connected) { openModal($("#mDash")); return; }
      setWallet(true);
      toast(CONFIG.demo ? "Demo: wallet connected. Real wallet connection gets wired in development." : "Wallet connected.");
    });
  });
  $("#buyBtn").addEventListener("click", function (e) {
    var v = amount();
    if (v < CONFIG.minUsd) { toast("Minimum purchase is $" + CONFIG.minUsd + "."); M.replay && M.replay(pay.closest(".field"), "is-denied"); return; }
    var base = v / CONFIG.price, l = level(v), bonus = l >= 0 ? base * CONFIG.tiers[l][1] / 100 : 0;
    purchases.push({ usd: v, base: base, bonus: bonus, nft: Math.floor(v / 500), at: new Date() });
    var r = hero.getBoundingClientRect(), b = e.currentTarget.getBoundingClientRect();
    M.burst && M.burst(hero, b.left - r.left + b.width / 2, b.top - r.top + 10, { count: 60 });
    if (soundOn) moo();
    renderDash();
    toast(CONFIG.demo ? "Demo purchase: " + fmt(base + bonus) + " $MOO added to your dashboard. No transaction was sent." : "Purchase confirmed!");
  });

  function renderDash() {
    var bal = 0, bon = 0, gold = 0;
    purchases.forEach(function (p) { bal += p.base; bon += p.bonus; gold += p.nft; });
    var rew = bal * CONFIG.autoApr / 100 * (30 / 365);
    var set = function (k, v) { var el = $('[data-dash="' + k + '"]'); if (el) el.textContent = v; };
    set("bal", fmt(bal) + " $MOO"); set("bonus", fmt(bon) + " $MOO"); set("rew", fmt(rew) + " $MOO"); set("total", fmt(bal + bon + rew) + " $MOO");
    set("gold", gold + " owned"); set("access", "0 owned");
    var tx = $('[data-dash="tx"]');
    tx.innerHTML = purchases.length ? purchases.map(function (p) { return '<div class="mrow" style="padding:6px 0">' + money(p.usd) + ' USDT <b>+' + fmt(p.base + p.bonus) + ' $MOO</b></div>'; }).join("") + '<div style="margin-top:6px;font-size:11px">Demo data. Rewards shown as 30 days at the presale APR.</div>' : (connected ? "No purchases yet." : "Your transaction history will appear here.");
  }

  /* ---------------- payment method ---------------- */
  var COINS = { eth: [["ETH", "Ethereum", "coin-eth"], ["USDT", "Tether (ERC-20)", "coin-usdt"], ["USDC", "USD Coin (ERC-20)", "coin-usdc"]], bsc: [["BNB", "BNB", "coin-bnb"], ["USDT", "Tether (BEP-20)", "coin-usdt"], ["USDC", "USD Coin (BEP-20)", "coin-usdc"]] };
  var net = "eth", sym = "USDT";
  function renderCoins() {
    $("#coins").innerHTML = COINS[net].map(function (c) { return '<button type="button" data-sym="' + c[0] + '" data-img="' + c[2] + '" aria-pressed="' + (c[0] === sym) + '"><img src="assets/crypto/' + c[2] + '.webp" alt="" /><span>' + c[0] + '<small>' + c[1] + '</small></span><svg width="18" height="18"><use href="#i-arrow" /></svg></button>'; }).join("");
    $$("#coins button").forEach(function (b) {
      b.addEventListener("click", function () {
        sym = b.dataset.sym; $("#paySym").textContent = sym; $("#payCoin").src = "assets/crypto/" + b.dataset.img + ".webp";
        $("#payNet").src = "assets/crypto/" + (net === "eth" ? "coin-eth" : "coin-bnb") + ".webp";
        closeModal($("#mPay"));
      });
    });
  }
  $$("#nets button").forEach(function (b) {
    b.addEventListener("click", function () { net = b.dataset.net; $$("#nets button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); renderCoins(); });
  });
  renderCoins();

  /* ---------------- modals ---------------- */
  var lastFocus;
  function openModal(m) {
    lastFocus = document.activeElement; m.hidden = false; document.body.style.overflow = "hidden";
    setTimeout(function () { var f = m.querySelector(".modal__x"); f && f.focus(); }, 50);
  }
  function closeModal(m) { m.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus && lastFocus.focus(); }
  $$("[data-open]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); menu(false); openModal(document.getElementById(b.dataset.open)); }); });
  $$(".modal").forEach(function (m) {
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest("[data-close]")) closeModal(m); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    $$(".modal").forEach(function (m) { if (!m.hidden) closeModal(m); });
    eco(false); menu(false);
  });

  /* ---------------- copy buttons ---------------- */
  function copy(text, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = "COPIED"; btn.classList.add("ok"); setTimeout(function () { btn.textContent = o; btn.classList.remove("ok"); }, 1600); };
    try { navigator.clipboard.writeText(text).then(done, function () { select(btn); }); } catch (e) { select(btn); }
  }
  function select(btn) { var el = btn.previousElementSibling; var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("Selected. Press Ctrl/Cmd+C to copy."); }
  $("#copyCa").addEventListener("click", function () { copy($("#ca").textContent, this); });
  $("#copyRef").addEventListener("click", function () { copy($("#refLink").textContent, this); });

  /* locked controls */
  $$("[data-deny]").forEach(function (b) { b.addEventListener("click", function () { M.replay && M.replay(b, "is-denied"); toast(b.textContent.indexOf("CLAIM") > -1 ? "Claiming opens at TGE." : "Staking opens after TGE."); }); });

  /* ---------------- listings ---------------- */
  var logos = [["OKX", "okx"], ["Bybit", "bybit"], ["KuCoin", "kucoin"], ["BitMart", "bitmart"], ["MEXC", "mexc"]], th = "";
  for (var r = 0; r < 4; r++) logos.forEach(function (l) {
    th += '<div class="tag"' + (r > 1 ? ' aria-hidden="true"' : "") + '><div class="tag__ring"></div><div class="tag__plate"></div><div class="tag__hole"></div><div class="tag__logo"><img src="assets/exchanges/' + l[1] + '.webp" alt="' + (r > 1 ? "" : l[0]) + '" /></div><div class="tag__stars">★★★</div><div class="tag__shine"></div></div>';
  });
  $("#track").innerHTML = th;

  /* ---------------- buying bonus levels ---------------- */
  var TC = ["var(--_bronze)", "var(--_silver)", "var(--_tgold)", "var(--_platinum)", "var(--_diamond)", "var(--_diamond)", "var(--_diamond)"];
  var ranges = ["$250 – $499.99", "$500 – $999.99", "$1,000 – $2,499.99", "$2,500 – $9,999.99", "$10,000 – $24,999.99", "$25,000 – $49,999.99", "$50,000+"];
  $("#levels").innerHTML = CONFIG.tiers.map(function (t, i) {
    return '<div class="lvl" style="--c:' + TC[i] + ';--step:' + i + '"><div class="lvl__card"><span class="lvl__n">LEVEL ' + (i + 1) + '</span><img class="lvl__g" src="' + GRENADE + '" alt="" /><span class="lvl__pct">+' + t[1] + '%</span><span class="lvl__x">EXTRA $MOO</span><span class="lvl__range">BUY ' + ranges[i] + '</span><span class="lvl__tier">STAKING POTENTIAL: ' + t[2] + '*</span></div><a class="moo-btn moo-btn--gold" href="#buy" data-amt="' + t[0] + '">BUY TOKEN</a></div>';
  }).join("");
  $$("#levels [data-amt]").forEach(function (a) { a.addEventListener("click", function () { pay.value = a.dataset.amt; update(true); }); });

  /* ---------------- leaderboards (sample rows) ---------------- */
  function wallet(seed) { var h = "0123456789abcdef", s = "0x"; for (var i = 0; i < 4; i++) s += h[(seed * (i + 7) * 31) % 16]; s += "…"; for (var j = 0; j < 4; j++) s += h[(seed * (j + 3) * 17) % 16]; return s; }
  var LB = {
    holders: [[1, 4820000, 5000], [2, 3960000, 3000], [3, 3105000, 2000], [4, 2240000, 1000], [5, 1980500, 900], [6, 1450000, 800], [7, 1190000, 700]],
    referrers: [[1, "$182,400", 5000], [2, "$126,950", 3000], [3, "$98,300", 2000], [4, "$64,120", 1000], [5, "$51,780", 900], [6, "$40,050", 800], [7, "$33,600", 700]]
  };
  $$("[data-lb]").forEach(function (lb) {
    var rows = LB[lb.dataset.lb];
    lb.querySelector("tbody").innerHTML = rows.map(function (r, i) {
      return '<tr class="' + (i < 3 ? "top" : "") + '"><td>' + (i < 3 ? '<span class="medal">' + r[0] + '</span>' : '<span class="rank">' + r[0] + '</span>') + '</td><td>' + wallet(r[0] + (lb.dataset.lb === "holders" ? 3 : 11)) + '</td><td>' + (typeof r[1] === "number" ? fmt(r[1]) : r[1]) + '</td><td>$' + fmt(r[2]) + '</td></tr>';
    }).join("");
  });

  /* ---------------- tokenomics ---------------- */
  var ALLOC = [
    ["PRESALE & COMMUNITY", 55, "#a1ff54", "Powering the 10-round $MOO presale, exclusive buying bonuses, and early community participation."],
    ["STAKING & REWARDS", 15, "#ecc028", "Supporting planned staking rewards, community incentives, and long-term participation in the $MOO ecosystem."],
    ["RWA ECOSYSTEM", 12, "#7fe8d6", "Allocated to support digital business expansion, strategic partnerships, technology integration, and the development of MOO.ARMY's RWA ecosystem."],
    ["CEX & DEX LIQUIDITY", 10, "#42a1e5", "Reserved to support liquidity for planned CEX and DEX listings and expand $MOO's global market reach."],
    ["MARKETING & GROWTH", 5, "#ffa71c", "Expanding $MOO's global visibility through strategic marketing campaigns, promotions, and MOO.ARMY community growth."],
    ["TREASURY & RESERVE", 3, "#d0874a", "A strategic reserve for the MOO.ARMY team, developers, operations, and future growth. Even bulls need a backup plan — and maybe a protein shake! 🐂"]
  ];
  var R = 80, C = 2 * Math.PI * R, acc = 0, svg = $("#donutSvg"), gap = 1.6;
  svg.innerHTML = ALLOC.map(function (a, i) {
    var len = C * a[1] / 100 - gap, off = -acc; acc += C * a[1] / 100;
    return '<circle data-i="' + i + '" cx="100" cy="100" r="' + R + '" stroke="' + a[2] + '" stroke-dasharray="0 ' + C + '" data-len="' + len + '" style="stroke-dashoffset:' + off + ';transition:stroke-dasharray 1100ms cubic-bezier(.22,1,.36,1) ' + (i * 120) + 'ms, stroke-width 300ms, opacity 300ms"><title>' + a[0] + ' ' + a[1] + '%</title></circle>';
  }).join("");
  $("#legend").innerHTML = ALLOC.map(function (a, i) { return '<button type="button" data-i="' + i + '"><i style="background:' + a[2] + '"></i>' + a[0] + '<b style="color:' + a[2] + '">' + a[1] + '%</b></button>'; }).join("");
  $("#bd").innerHTML = ALLOC.map(function (a, i) { return '<article class="bd__c" data-i="' + i + '" style="--c:' + a[2] + '"><div class="bd__pct" data-pct="' + a[1] + '">' + a[1] + '%</div><h4>' + a[0] + '</h4><p>' + a[3] + '</p><div class="bd__bar"><i data-w="' + a[1] + '"></i></div></article>'; }).join("");
  function hi(i) {
    $$("#donutSvg circle").forEach(function (c) { c.classList.toggle("hi", +c.dataset.i === i); c.classList.toggle("dim", i != null && +c.dataset.i !== i); });
    $$("#legend button, #bd .bd__c").forEach(function (b) { b.classList.toggle("hi", +b.dataset.i === i); });
  }
  $$("#donutSvg circle, #legend button, #bd .bd__c").forEach(function (el) {
    el.addEventListener("mouseenter", function () { hi(+el.dataset.i); });
    el.addEventListener("mouseleave", function () { hi(null); });
    el.addEventListener("focus", function () { hi(+el.dataset.i); });
    el.addEventListener("blur", function () { hi(null); });
  });

  /* ---------------- staking cards ---------------- */
  var ST = [["BRONZE", 10, "7,500+"], ["SILVER", 20, "15,000+"], ["GOLD", 30, "30,000+"], ["PLATINUM", 50, "75,000+"], ["DIAMOND", 75, "200,000+"]];
  $("#rail").innerHTML = ST.map(function (s) {
    return '<article class="scard"><div class="scard__rank">' + s[0] + ' TIER</div><div class="scard__steak"><div class="ring"></div><span class="steam"></span><span class="steam"></span><span class="steam"></span><img src="assets/props/steak.webp" alt="" /></div><div class="scard__apy"><span class="n" data-to="' + s[1] + '">' + s[1] + '</span><small>%</small></div><div class="scard__lbl">TARGET APY</div><div class="scard__min">' + s[2] + ' $MOO</div></article>';
  }).join("");
  $$(".scard").forEach(function (c) { M.tilt && M.tilt(c, 9); });

  /* ---------------- roadmap ---------------- */
  var P = [
    ["roadmap-phase1-presale", "PRESALE & FOUNDATION", "Building the herd. Laying the foundation.", "Every powerful ecosystem starts with a strong foundation. MOO.ARMY is bringing together early supporters while developing the technology, tokenomics, and digital-first RWA strategy behind its next chapter.", ["Build and grow the global MOO.ARMY community.", "Run the 10-round $MOO presale with exclusive buying bonuses.", "Introduce referral rewards, leaderboards, and two NFT collections for eligible supporters: 500 GOLD NFTs and 1,000 ACCESS NFTs.", "Develop and test smart contracts, tokenomics, and the RWA ecosystem framework."]],
    ["roadmap-phase2-tge-listings", "TGE & LISTINGS", "From presale to the next chapter of $MOO.", "The mission moves forward as we prepare $MOO for its post-presale ecosystem. Our focus shifts toward token accessibility, staking opportunities, and expanding our presence in the crypto market.", ["Complete the presale and launch the Token Generation Event (TGE).", "Enable withdrawal of purchased $MOO tokens under the published distribution terms.", "Expand $MOO's global presence through planned CEX and DEX listings.", "Introduce 5 staking tiers, from Bronze to Diamond, and develop NFT membership benefits."]],
    ["roadmap-phase3-digital-rwa", "DIGITAL RWA EXPANSION", "From meme energy to real digital business.", "MOO.ARMY takes its RWA vision into the real world through opportunities in media, advertising, and online businesses. The goal is to develop revenue-generating operations that can support the ecosystem beyond market hype.", ["Identify digital business acquisition and partnership opportunities.", "Develop potential revenue streams through media, advertising, and digital services.", "Establish a treasury framework to support business expansion.", "Build operational transparency and ecosystem reporting processes."]],
    ["roadmap-phase4-long-term", "LONG-TERM GROWTH", "Beyond the hype. Built for the long run.", "The token launch is just the beginning. Our ambition is to take MOO.ARMY global, expanding digital business opportunities, unlocking greater $MOO utility, and uniting a powerful worldwide community. We're not building for the next bull run. We're building for the long run.", ["Expand the portfolio of digital businesses and potential revenue streams.", "Develop planned token buybacks, burns, and additional utility mechanisms.", "Explore treasury reinvestment and long-term business growth opportunities.", "Expand NFT benefits, community rewards, and ecosystem features."]]
  ];
  var road = $("#road"), stops = [], cur = -1, rmTimer;
  P.forEach(function (p, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "stop"; b.setAttribute("role", "tab");
    b.innerHTML = '<span class="stop__dot">' + (i + 1) + '</span>PHASE ' + (i + 1);
    b.addEventListener("click", function () { clearInterval(rmTimer); show(i); });
    road.appendChild(b); stops.push(b);
  });
  function show(i, still) {
    if (i === cur) return; cur = i;
    stops.forEach(function (s, k) { s.classList.toggle("on", k <= i); s.classList.toggle("cur", k === i); s.setAttribute("aria-selected", k === i); });
    $("#roadFill").style.width = (75 * i / 3) + "%";
    var p = P[i], img = $("#phaseImg");
    img.src = "assets/sections/" + p[0] + ".webp"; img.alt = "Phase " + (i + 1) + ": " + p[1];
    $("#phaseCopy").innerHTML = '<div class="copy__k">PHASE ' + (i + 1) + '</div><h3 class="copy__t">' + p[1] + '</h3><div class="copy__s">' + p[2] + '</div><p class="copy__p">' + p[3] + '</p><ul>' + p[4].map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul>";
    if (!still && M.replay) { M.replay($("#badge"), "in"); M.replay($("#phaseCopy"), "in"); }
  }
  show(0, true);

  /* ---------------- FAQ ---------------- */
  var FAQ = [
    ["What is MOO.ARMY?", "MOO.ARMY is more than a memecoin: it's where meme energy meets real-world ambition. Our digital-first RWA vision focuses on media, advertising, and online businesses to expand $MOO utility and support long-term ecosystem growth."],
    ["What is MOO.ARMY's RWA vision?", "Our RWA strategy focuses on digital businesses, including media platforms, advertising networks, online services, and other revenue-generating digital opportunities. The goal is to develop an ecosystem that expands $MOO utility and supports long-term growth."],
    ["How can I buy $MOO?", "Connect your Web3 wallet at moo.army, choose your payment method, enter your purchase amount, and confirm the transaction. The presale consists of 10 rounds, with a minimum purchase of $25. All purchased $MOO tokens are automatically staked at 55% APR during the presale, allowing you to earn rewards from day one."],
    ["How do presale buying bonuses work?", "Get extra $MOO tokens with every qualifying presale purchase of $250 or more! Bonuses range from 5% to 50%, depending on your purchase amount, and are calculated separately for each transaction."],
    ["How does 55% APR auto-staking work?", "Your base purchased $MOO automatically accrues staking rewards at a 55% annualized simple rate from transaction confirmation until TGE. No additional staking action is required, and buying bonuses are excluded from the calculation."],
    ["How do I claim my $MOO?", "After the presale ends, you'll be able to claim your purchased $MOO tokens and accrued staking rewards by connecting your original wallet and clicking \"CLAIM.\" All tokens will be 100% unlocked at TGE (no vesting) and claimable in a single transaction, coinciding with the planned CEX/DEX listings."],
    ["How do the 5 staking tiers work?", "After TGE, MOO.ARMY plans to introduce five staking tiers: Bronze, Silver, Gold, Platinum, and Diamond, with target APYs ranging from 10% to 75% based on the amount staked. Lock-up periods, withdrawal conditions, and final reward rates will be announced before launch."],
    ["How can I get a MOO.ARMY NFT?", "For every full $500 spent on $MOO in a single presale transaction, you qualify for one NFT, while supplies last. For example, a $5,000 purchase qualifies for 10 NFTs, subject to availability. The first 500 NFTs belong to the exclusive GOLD collection, followed by 1,000 ACCESS NFTs. Both offer planned membership benefits, with GOLD NFTs also planned for the RWA Rewards Pool."],
    ["How does the referral program work?", "Earn a 25% commission on every qualifying $MOO purchase made through your referral link. Rewards are instantly sent directly to your wallet via smart contract in the same cryptocurrency used for the purchase, including USDT, USDC, ETH, BNB, and other supported tokens."],
    ["How does the $50K leaderboard work?", "Compete for a share of the $50,000 presale reward pool across two leaderboards: TOP 50 HOLDERS and TOP 50 REFERRERS. The top 50 eligible participants in each leaderboard will qualify for rewards based on their final rankings, subject to official competition rules."],
    ["When will $MOO be listed?", "Following the completion of the presale campaign, $MOO will launch on decentralized (DEX) and centralized (CEX) exchanges. Official listing dates, exchange names, and trading details will be announced through MOO.ARMY's official channels."],
    ["Where can I find official info & support?", "Use the official MOO.ARMY website, Whitepaper, and verified community channels for project updates and support. Our support team is available 24/7: email support@moo.army or Telegram @MooCallCenter. Stay safe: MOO.ARMY support will never contact you first via private messages on Telegram or X, or ask for your recovery phrase or private keys."]
  ];
  $("#qa").innerHTML = FAQ.map(function (f, i) {
    return '<details class="q"' + (i === 0 ? " open" : "") + '><summary>' + f[0] + '<i><svg><use href="#i-plus" /></svg></i></summary><div class="q__a"><p>' + f[1] + '</p></div></details>';
  }).join("");
  $$(".q").forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) $$(".q").forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* ---------------- scroll reveals (visible at rest) ---------------- */
  var rvs = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var vh = window.innerHeight;
    rvs.forEach(function (el) { if (el.getBoundingClientRect().top > vh) el.classList.add("pre"); });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove("pre"); io.unobserve(x.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rvs.forEach(function (el) { io.observe(el); });
  }

  /* one-shot moments when a section arrives */
  var once = [
    ["#donut", function () { $$("#donutSvg circle").forEach(function (c) { c.setAttribute("stroke-dasharray", c.dataset.len + " " + C); }); }],
    ["#bd", function () { $$("#bd [data-w]").forEach(function (b) { b.style.width = b.dataset.w * 1.6 + "%"; }); $$("#bd [data-pct]").forEach(function (p) { M.countUp ? M.countUp(p, +p.dataset.pct, { from: 0, duration: 1200, format: function (n) { return Math.round(n) + "%"; } }) : 0; }); }],
    ["#rail", function () { $$("#rail .n").forEach(function (n, i) { setTimeout(function () { M.countUp ? M.countUp(n, +n.dataset.to, { from: 0, duration: 1100 + i * 160 }) : 0; }, i * 110); }); }],
    ["[data-lb='holders']", function (el) { el.classList.add("in"); }],
    ["[data-lb='referrers']", function (el) { el.classList.add("in"); }],
    ["#road", function () { rmTimer = setInterval(function () { show((cur + 1) % 4); }, 6000); }]
  ];
  if ("IntersectionObserver" in window) {
    once.forEach(function (o) {
      var el = $(o[0]); if (!el) return;
      var ob = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o[1](el); ob.disconnect(); } }, { threshold: 0.3 });
      ob.observe(el);
    });
  } else once.forEach(function (o) { var el = $(o[0]); el && o[1](el); });
})();
