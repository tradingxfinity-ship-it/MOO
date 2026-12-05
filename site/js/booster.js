/* MOO.ARMY — "The Booster Pack" homepage behavior. Depends on js/moo.js (window.MooArmy). */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     CONFIG: every presale figure lives here. Wire to the contract/API in
     development. demo:true simulates the wallet and purchases.
  ------------------------------------------------------------------ */
  var CONFIG = {
    demo: true,
    round: 1, rounds: 10,
    listing: 0.05, multiple: "10X",
    price: 0.005, next: 0.0065,
    sold: 200000, capUsd: 150000, filled: 70,
    roundEnds: Date.now() + (((2 * 24 + 14) * 60 + 37) * 60 + 12) * 1000,
    goldClaimed: 1, goldTotal: 500, accessClaimed: 0, accessTotal: 1000, goldSoldOut: false,
    minUsd: 25,
    autoApr: 55,
    /* [minimum USD, bonus %, staking potential, rarity class, rarity name] */
    tiers: [[250, 5, "BRONZE+", "common", "COMMON"], [500, 7.5, "SILVER+", "uncommon", "UNCOMMON"], [1000, 10, "GOLD+", "rare", "RARE"], [2500, 15, "PLATINUM+", "epic", "EPIC"], [10000, 20, "DIAMOND", "legend", "LEGENDARY"], [25000, 30, "DIAMOND", "legend", "LEGENDARY"], [50000, 50, "DIAMOND", "legend", "MYTHIC"]]
  };

  var M = window.MooArmy || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return Math.round(n).toLocaleString("en-US"); };
  var money = function (n) { return "$" + Number(n).toLocaleString("en-US"); };
  var short = function (n) { return n >= 1000 ? "$" + (n / 1000) + "K" : "$" + n; };
  var reduce = !!M.reducedMotion;
  var A = "assets/";

  /* ---------------- the card builder: one anatomy for every card ---------------- */
  function pips(n) { var s = '<span class="rarity" aria-hidden="true">'; for (var i = 0; i < 5; i++) s += '<i' + (i < n ? "" : ' class="off"') + "></i>"; return s + "</span>"; }
  function card(o) {
    var art = o.art || '<img src="' + o.img + '" alt="' + (o.alt || "") + '" loading="lazy" />';
    return '<div class="card ' + (o.cls || "") + '"' + (o.style ? ' style="' + o.style + '"' : "") + '>' +
      '<div class="card__face">' +
      '<div class="card__top"><span>' + o.name + '</span>' + (o.gem != null ? '<span class="card__gem">' + o.gem + "</span>" : "") + "</div>" +
      '<div class="card__art">' + art + "</div>" +
      '<div class="card__type">' + o.type + "</div>" +
      '<div class="card__text">' + (o.text || "") + "</div>" +
      '<div class="card__stats"><span class="stat">' + (o.stat || "") + (o.statLabel ? " <small>" + o.statLabel + "</small>" : "") + "</span>" + (o.pips ? pips(o.pips) : '<span class="card__no">' + (o.no || "") + "</span>") + "</div>" +
      "</div></div>";
  }
  function tiltAll(root) { $$(".card", root).forEach(function (c) { if (!c._tilt && M.tilt) { M.tilt(c, 12); c._tilt = 1; } }); }

  /* ---------------- toast ---------------- */
  var toastT;
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 3400); }

  /* ---------------- header ---------------- */
  var hdr = $("#hdr");
  function onScroll() { hdr.classList.toggle("is-solid", window.scrollY > 20); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var ecoBtn = $("#ecoBtn"), ecoMenu = $("#ecoMenu");
  function eco(open) { ecoBtn.setAttribute("aria-expanded", open); ecoMenu.hidden = !open; }
  ecoBtn.addEventListener("click", function (e) { e.stopPropagation(); eco(ecoMenu.hidden); });
  ecoMenu.addEventListener("click", function (e) { if (e.target.closest("a")) eco(false); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".dd")) eco(false); });
  var burger = $("#burger"), drawer = $("#drawer");
  function menu(open) { burger.setAttribute("aria-expanded", open); drawer.hidden = !open; document.body.style.overflow = open ? "hidden" : ""; }
  burger.addEventListener("click", function () { menu(drawer.hidden); });
  drawer.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  var navLinks = $$(".nav .lk[href^='#']");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) navLinks.forEach(function (a) { a.classList.toggle("cur", a.getAttribute("href") === "#" + x.target.id); }); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["lore", "how", "roadmap", "deck", "faq", "ladder"].forEach(function (id) { var el = document.getElementById(id); el && spy.observe(el); });
  }

  /* ---------------- hero: letters flip up, the hand is dealt ---------------- */
  var ci = 0;
  $$("[data-split]").forEach(function (el) {
    var words = el.textContent.split(" ");
    el.textContent = "";
    words.forEach(function (w, wi) {
      var ws = document.createElement("span"); ws.className = "word";
      w.split("").forEach(function (ch) { var s = document.createElement("span"); s.className = "ch"; s.textContent = ch; s.style.setProperty("--i", ci++); ws.appendChild(s); });
      el.appendChild(ws);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  $("#hand").innerHTML = [
    card({ cls: "card--rare", name: "GOLD NFT", gem: "500", img: A + "hero/nft-royal-cow-500.webp", alt: "Royal cow GOLD NFT", type: "Legendary drop · NFT", text: "<b>1 NFT</b> for every $500 in a single transaction. Only 500 exist.", stat: "500", statLabel: "SUPPLY", no: "001/500" }),
    card({ cls: "card--legend", name: "THE MOO ARMY", gem: "RWA", img: A + "hero/cows-trio-farmer-soldier-miner.webp", alt: "Farmer, soldier and miner cows", type: "Herd · Farmer · Soldier · Miner", text: "Builds real-world digital businesses. <b>Shares the harvest</b> with the herd.", stat: "555M", statLabel: "SUPPLY", no: "000/555" }),
    card({ cls: "card--lime", name: "AUTO-STAKER", gem: "55%", img: A + "hero/cow-soldier-gold-bag.webp", alt: "Soldier cow carrying a bag of gold", type: "Ability · Passive", text: "Every presale buy <b>stakes itself at 55% APR</b> until TGE.", stat: "55%", statLabel: "APR", no: "055/555" })
  ].map(function (c) { return '<div class="slot">' + c + "</div>"; }).join("");

  /* ---------------- sound: a synthesized moo ---------------- */
  var actx;
  function moo() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = actx.currentTime, o = actx.createOscillator(), o2 = actx.createOscillator(), f = actx.createBiquadFilter(), g = actx.createGain();
      o.type = "sawtooth"; o2.type = "square";
      o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(118, t + 0.25); o.frequency.linearRampToValueAtTime(96, t + 1.1);
      o2.frequency.setValueAtTime(75, t); o2.frequency.linearRampToValueAtTime(48, t + 1.1);
      f.type = "lowpass"; f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(1100, t + 0.35); f.frequency.linearRampToValueAtTime(320, t + 1.2); f.Q.value = 7;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t + 0.12); g.gain.setValueAtTime(0.3, t + 0.8); g.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(actx.destination);
      o.start(t); o2.start(t); o.stop(t + 1.35); o2.stop(t + 1.35);
    } catch (e) { /* audio unavailable */ }
  }
  function rip() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var len = actx.sampleRate * 0.35, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      var s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
      s.buffer = buf; f.type = "highpass"; f.frequency.value = 1800; g.gain.value = 0.4;
      s.connect(f); f.connect(g); g.connect(actx.destination); s.start();
    } catch (e) { /* audio unavailable */ }
  }
  var soundOn = false;
  $("#sound").addEventListener("click", function () { soundOn = !soundOn; this.setAttribute("aria-pressed", soundOn); if (soundOn) moo(); });

  /* ---------------- the pack shop (presale) ---------------- */
  $$("[data-c]").forEach(function (el) {
    var v = { round: CONFIG.round, rounds: CONFIG.rounds, listing: "$" + CONFIG.listing, multiple: CONFIG.multiple, price: "$" + CONFIG.price.toFixed(4), next: "$" + CONFIG.next.toFixed(4), step: "+" + Math.round((CONFIG.next / CONFIG.price - 1) * 100) + "%", cap: short(CONFIG.capUsd) }[el.dataset.c];
    if (v != null) el.textContent = v;
  });
  if (CONFIG.round >= 7) $("#shop").classList.add("is-race");
  $("#claimed").textContent = CONFIG.goldClaimed;
  $("#odds").innerHTML = CONFIG.tiers.map(function (t) {
    return '<button type="button" class="odd" data-v="' + t[0] + '" style="--r:var(--' + t[3] + ')" aria-label="' + money(t[0]) + ' and up: plus ' + t[1] + ' percent bonus"><span class="mini"></span><b>' + short(t[0]) + '</b><small>+' + t[1] + '%</small></button>';
  }).join("");
  var odds = $$(".odd"), lastLevel = -1, pay = $("#pay");
  function amount() { return parseFloat(String(pay.value).replace(/[^0-9.]/g, "")) || 0; }
  function level(v) { var l = -1; CONFIG.tiers.forEach(function (t, i) { if (v >= t[0]) l = i; }); return l; }
  function quote(v) { var base = v / CONFIG.price, l = level(v), pct = l >= 0 ? CONFIG.tiers[l][1] : 0; return { v: v, base: base, l: l, pct: pct, bonus: base * pct / 100, nft: CONFIG.goldSoldOut ? 0 : Math.floor(v / 500) }; }

  function update(animate) {
    var q = quote(amount());
    M.countUp ? M.countUp($("#get"), q.base + q.bonus, { duration: 600, format: fmt }) : ($("#get").textContent = fmt(q.base + q.bonus));
    var b = $("#bonus");
    if (q.pct) {
      b.className = "bonus";
      b.innerHTML = '<svg><use href="#i-gift" /></svg>' + CONFIG.tiers[q.l][4] + " pull: +" + fmt(q.bonus) + " $MOO (+" + q.pct + "%)";
      if (q.l !== lastLevel && M.replay) M.replay(b, "pop");
    } else {
      b.className = "bonus zero";
      b.textContent = q.v > 0 ? (q.v < CONFIG.minUsd ? "Minimum purchase is $" + CONFIG.minUsd : "Add " + money(Math.ceil(CONFIG.tiers[0][0] - q.v)) + " more for a COMMON bonus (+5%)") : "Bonuses start at $250";
    }
    odds.forEach(function (o, i) {
      var on = i <= q.l;
      if (on && !o.classList.contains("on") && animate && M.replay) setTimeout(function () { M.replay(o, "charge"); }, Math.max(0, i - (lastLevel + 1)) * 70);
      o.classList.toggle("on", on); o.classList.toggle("top", i === q.l);
    });
    lastLevel = q.l;
    var up = $("#upsell"), t = $("#upT"), html;
    if (CONFIG.goldSoldOut) { up.classList.add("upsell--stake"); html = "BUY $MOO → <em>" + CONFIG.autoApr + "% APR</em> AUTO-STAKE"; }
    else if (q.v <= 0) html = "BUY <em>$500</em> IN TOKENS → GET <em>1 NFT</em>";
    else if (q.nft < 1) html = "ADD <em>" + money(Math.ceil(500 - q.v)) + "</em> MORE → GET <em>1 NFT</em>";
    else html = "YOU UNLOCK <em>" + q.nft + " GOLD NFT" + (q.nft > 1 ? "S" : "") + "</em>";
    if (t.innerHTML !== html) { t.innerHTML = html; M.replay && M.replay(up, "swap"); }
  }
  pay.addEventListener("input", function () { update(true); });
  $$(".presets button, .odd").forEach(function (b) { b.addEventListener("click", function () { pay.value = b.dataset.v; update(true); }); });
  $("#upsell").addEventListener("click", function (e) { e.preventDefault(); pay.value = (Math.floor(amount() / 500) + 1) * 500; update(true); });
  update(false);

  var prev = {};
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function clock() {
    var left = Math.max(0, Math.floor((CONFIG.roundEnds - Date.now()) / 1000));
    var p = { cd: Math.floor(left / 86400), ch: Math.floor(left % 86400 / 3600), cm: Math.floor(left % 3600 / 60), cs: left % 60 };
    Object.keys(p).forEach(function (k) { var el = document.getElementById(k), v = pad(p[k]); if (prev[k] !== v) { el.textContent = v; if (prev[k] && M.replay) M.replay(el, "flip"); prev[k] = v; } });
  }
  clock(); setInterval(clock, 1000);
  setTimeout(function () {
    $("#fill").style.width = CONFIG.filled + "%"; $("#bar").setAttribute("aria-valuenow", CONFIG.filled);
    M.countUp ? M.countUp($("#pct"), CONFIG.filled, { duration: 1300 }) : ($("#pct").textContent = CONFIG.filled);
    M.countUp ? M.countUp($("#sold"), CONFIG.sold, { duration: 1400, format: fmt }) : ($("#sold").textContent = fmt(CONFIG.sold));
    lastLevel = -1; odds.forEach(function (o) { o.classList.remove("on"); }); update(true);
  }, 1100);

  /* ---------------- wallet (simulated in demo mode) ---------------- */
  var connected = false, purchases = [];
  function setWallet(on) {
    connected = on;
    $$("[data-wallet-label]").forEach(function (el) { el.textContent = el.closest("#mDash") ? (on ? "Disconnect" : "Connect") : (on ? "0x7a3…c91e" : "Connect wallet"); });
    $("#dashConnect").classList.toggle("btn--locked", false);
    $("#shopConnect").hidden = on; $("#buyBtn").hidden = !on;
    $("#refConnect").hidden = on;
    $("#refLink").textContent = on ? "https://moo.army/?ref=0x7a3c91e" : "Connect your wallet to get your referral link.";
    $("#copyRef").disabled = !on;
    renderDash();
  }
  $$("[data-connect]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (connected && b.id === "dashConnect") { setWallet(false); toast("Wallet disconnected."); return; }
      if (connected) { openModal($("#mDash")); return; }
      setWallet(true);
      toast(CONFIG.demo ? "Demo: wallet connected. Real wallet connection gets wired in development." : "Wallet connected.");
    });
  });
  function renderDash() {
    var bal = 0, bon = 0, gold = 0;
    purchases.forEach(function (p) { bal += p.base; bon += p.bonus; gold += p.nft; });
    var rew = bal * CONFIG.autoApr / 100 * (30 / 365);
    var set = function (k, v) { var el = $('[data-dash="' + k + '"]'); if (el) el.textContent = v; };
    set("bal", fmt(bal) + " $MOO"); set("bonus", fmt(bon) + " $MOO"); set("rew", fmt(rew) + " $MOO"); set("total", fmt(bal + bon + rew) + " $MOO"); set("gold", gold + " owned"); set("access", "0 owned");
    $('[data-dash="tx"]').innerHTML = purchases.length ? purchases.map(function (p) { return '<div class="mrow" style="padding:6px 0">' + money(p.v) + " " + p.sym + " <b>+" + fmt(p.base + p.bonus) + " $MOO</b></div>"; }).join("") + '<div style="margin-top:6px;font-size:11px">Demo data. Rewards shown as 30 days at the presale APR.</div>' : (connected ? "No purchases yet." : "Your transaction history will appear here.");
  }

  /* ---------------- PACK OPENING: the purchase moment ---------------- */
  var reveal = $("#reveal"), rPack = $("#revealPack"), pulled = $("#pulled"), lastQuote, busy = false;
  var RANK = { common: 1, uncommon: 2, rare: 3, epic: 4, legend: 5 };
  function openPack() {
    var q = quote(amount());
    if (q.v < CONFIG.minUsd) { toast("Minimum purchase is $" + CONFIG.minUsd + "."); M.replay && M.replay($(".field"), "is-denied"); return; }
    if (busy) return; busy = true; lastQuote = q;
    var cards = [card({ cls: "card--lime", name: "$MOO", gem: "x1", img: A + "brand/moo-coin.webp", type: "Base pull · Token", text: "Your purchased $MOO at <b>$" + CONFIG.price.toFixed(4) + "</b>.", stat: fmt(q.base), statLabel: "$MOO" })];
    var best = "uncommon", bestName = "YOUR PACK";
    if (q.l >= 0) {
      var t = CONFIG.tiers[q.l]; best = t[3]; bestName = t[4];
      cards.push(card({ cls: "card--" + t[3], name: t[4] + " BONUS", gem: "+" + t[1] + "%", art: '<img src="' + A + 'hero/grenade-emerald.webp" alt="" style="width:62%;height:auto;margin:auto" />', type: "Bonus · Level " + (q.l + 1), text: "<b>+" + fmt(q.bonus) + " $MOO</b> added to your allocation.", stat: "+" + t[1] + "%", statLabel: "EXTRA", pips: Math.min(5, RANK[t[3]]) }));
    }
    if (q.nft > 0) cards.push(card({ cls: "card--rare", name: "GOLD NFT", gem: "x" + q.nft, img: A + "hero/nft-royal-cow-500.webp", type: "Legendary drop · NFT", text: "<b>" + q.nft + " GOLD NFT" + (q.nft > 1 ? "s" : "") + "</b> reserved for your wallet.", stat: "x" + q.nft, statLabel: "NFT" }));
    cards.push(card({ cls: "card--epic", name: "AUTO-STAKE", gem: CONFIG.autoApr + "%", img: A + "hero/cow-soldier-gold-bag.webp", type: "Ability · Passive", text: "Earning <b>" + CONFIG.autoApr + "% APR</b> from now until TGE.", stat: CONFIG.autoApr + "%", statLabel: "APR" }));
    var n = cards.length, vw = Math.min(window.innerWidth, 1100), cw = window.innerWidth <= 640 ? window.innerWidth * 0.3 : Math.min(200, window.innerWidth * 0.26), gap = Math.min(220, (vw - cw - 40) / Math.max(1, n - 1));
    pulled.innerHTML = cards.map(function (c, k) {
      var off = k - (n - 1) / 2;
      return c.replace('class="card ', 'style="--x:' + (off * gap).toFixed(0) + 'px;--y:' + (Math.abs(off) * 14).toFixed(0) + 'px;--rot:' + (off * 5).toFixed(1) + 'deg;--k:' + k + '" class="card ');
    }).join("");
    tiltAll(pulled);
    $("#revealT").textContent = q.l >= 0 ? "YOU PULLED " + (/^[AEIOU]/.test(bestName) ? "AN " : "A ") + bestName + "!" : "PACK OPENED!";
    $("#revealS").textContent = fmt(q.base + q.bonus) + " $MOO" + (q.nft ? " · " + q.nft + " GOLD NFT" + (q.nft > 1 ? "s" : "") : "") + " · " + CONFIG.autoApr + "% APR auto-staking";
    $("#revealDemo").textContent = CONFIG.demo ? "Demo mode: no transaction was sent." : "";
    reveal.classList.remove("opened"); pulled.classList.remove("show");
    rPack.className = "pack"; rPack.style.opacity = "";
    reveal.hidden = false; document.body.style.overflow = "hidden";
    var T = reduce ? [0, 0, 0] : [900, 500, 450];
    requestAnimationFrame(function () { rPack.classList.add("shake"); });
    setTimeout(function () { rPack.classList.add("torn"); if (soundOn) rip(); }, T[0]);
    setTimeout(function () { rPack.classList.add("gone"); }, T[0] + T[1]);
    setTimeout(function () {
      reveal.classList.add("opened"); pulled.classList.add("show");
      var r = reveal.getBoundingClientRect();
      M.burst && M.burst(reveal, r.width / 2, r.height * 0.45, { count: 70 });
      if (soundOn) moo();
      busy = false;
      setTimeout(function () { $("#revealDone").focus(); }, 300);
    }, T[0] + T[1] + T[2]);
    purchases.push({ v: q.v, sym: $("#paySym").textContent, base: q.base, bonus: q.bonus, nft: q.nft });
    renderDash();
  }
  function closeReveal() { reveal.hidden = true; document.body.style.overflow = ""; }
  $("#buyBtn").addEventListener("click", openPack);
  $("#shopPack").addEventListener("click", function () { connected ? openPack() : toast("Connect your wallet to open a pack."); });
  $("#revealDone").addEventListener("click", function () { closeReveal(); toast((CONFIG.demo ? "Demo: " : "") + fmt(lastQuote.base + lastQuote.bonus) + " $MOO added to your dashboard."); });
  $("#revealAgain").addEventListener("click", function () { closeReveal(); pay.focus(); $("#buy").scrollIntoView({ block: "center" }); });

  /* ---------------- payment method ---------------- */
  var COINS = { eth: [["ETH", "Ethereum", "coin-eth"], ["USDT", "Tether (ERC-20)", "coin-usdt"], ["USDC", "USD Coin (ERC-20)", "coin-usdc"]], bsc: [["BNB", "BNB", "coin-bnb"], ["USDT", "Tether (BEP-20)", "coin-usdt"], ["USDC", "USD Coin (BEP-20)", "coin-usdc"]] };
  var net = "eth", sym = "USDT";
  function renderCoins() {
    $("#coins").innerHTML = COINS[net].map(function (c) { return '<button type="button" data-sym="' + c[0] + '" data-img="' + c[2] + '" aria-pressed="' + (c[0] === sym) + '"><img src="' + A + "crypto/" + c[2] + '.webp" alt="" /><span>' + c[0] + "<small>" + c[1] + '</small></span><svg><use href="#i-arrow" /></svg></button>'; }).join("");
    $$("#coins button").forEach(function (b) {
      b.addEventListener("click", function () {
        sym = b.dataset.sym; $("#paySym").textContent = sym; $("#payCoin").src = A + "crypto/" + b.dataset.img + ".webp";
        $("#payNet").src = A + "crypto/" + (net === "eth" ? "coin-eth" : "coin-bnb") + ".webp";
        closeModal($("#mPay"));
      });
    });
  }
  $$("#nets button").forEach(function (b) { b.addEventListener("click", function () { net = b.dataset.net; $$("#nets button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); renderCoins(); }); });
  renderCoins();

  /* ---------------- modals ---------------- */
  var lastFocus;
  function openModal(m) { lastFocus = document.activeElement; m.hidden = false; document.body.style.overflow = "hidden"; setTimeout(function () { var f = m.querySelector(".modal__x"); f && f.focus(); }, 50); }
  function closeModal(m) { m.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus && lastFocus.focus(); }
  $$("[data-open]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); menu(false); openModal(document.getElementById(b.dataset.open)); }); });
  $$(".modal").forEach(function (m) { m.addEventListener("click", function (e) { if (e.target === m || e.target.closest("[data-close]")) closeModal(m); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    $$(".modal").forEach(function (m) { if (!m.hidden) closeModal(m); });
    if (!reveal.hidden && !busy) closeReveal();
    eco(false); menu(false);
  });

  function copy(text, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = "COPIED"; btn.classList.add("ok"); setTimeout(function () { btn.textContent = o; btn.classList.remove("ok"); }, 1600); };
    try { navigator.clipboard.writeText(text).then(done, function () { selectText(btn); }); } catch (e) { selectText(btn); }
  }
  function selectText(btn) { var el = btn.previousElementSibling, r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); toast("Selected. Press Ctrl/Cmd+C to copy."); }
  $("#copyCa").addEventListener("click", function () { copy($("#ca").textContent, this); });
  $("#copyRef").addEventListener("click", function () { copy($("#refLink").textContent, this); });
  $$("[data-deny]").forEach(function (b) { b.addEventListener("click", function () { M.replay && M.replay(b, "is-denied"); toast(b.textContent.indexOf("Claim") > -1 ? "Claiming opens at TGE." : "Staking opens after TGE."); }); });

  /* ---------------- listings: face-down cards ---------------- */
  var EX = [["OKX", "okx"], ["Bybit", "bybit"], ["KuCoin", "kucoin"], ["BitMart", "bitmart"], ["MEXC", "mexc"]];
  $("#flips").innerHTML = EX.map(function (e, i) {
    return '<button type="button" class="flip deal" style="--d:' + i + '" aria-label="Potential listing target: ' + e[0] + '"><div class="flip__in"><div class="flip__front"><i>0' + (i + 1) + '</i><img src="' + A + "exchanges/" + e[1] + '.webp" alt="' + e[0] + '" /><small>POTENTIAL TARGET</small></div><div class="cardback"><img src="' + A + 'brand/cow-helmet-avatar.webp" alt="" /><span>?</span></div></div></button>';
  }).join("");
  $$(".flip").forEach(function (f) { f.addEventListener("click", function () { f.classList.toggle("on"); }); });

  /* ---------------- pack odds (bonus levels) ---------------- */
  var ranges = ["$250 – $499.99", "$500 – $999.99", "$1,000 – $2,499.99", "$2,500 – $9,999.99", "$10,000 – $24,999.99", "$25,000 – $49,999.99", "$50,000+"];
  $("#oddsrow").innerHTML = CONFIG.tiers.map(function (t, i) {
    return '<div class="slot deal" style="--step:' + i + ';--d:' + i + '">' +
      card({ cls: "card--" + t[3], name: "LEVEL " + (i + 1), gem: t[4].charAt(0), art: '<div class="big"><img src="' + A + 'hero/grenade-emerald.webp" alt="" /><b>+' + t[1] + '%</b><span>EXTRA $MOO</span></div>', type: t[4] + " · " + t[2] + "*", text: "", stat: short(t[0]) + (i === 6 ? "+" : ""), pips: Math.min(5, i + 1) }).replace('<div class="card ', '<div title="Buy ' + ranges[i] + '" class="card ') +
      '<a class="btn btn--gold" href="#buy" data-amt="' + t[0] + '">Buy token</a></div>';
  }).join("");
  $$("#oddsrow [data-amt]").forEach(function (a) { a.addEventListener("click", function () { pay.value = a.dataset.amt; update(true); }); });

  /* ---------------- ranked ladder ---------------- */
  function wallet(seed) { var h = "0123456789abcdef", s = "0x", x = seed * 2654435761 % 4294967296; for (var i = 0; i < 8; i++) { x = (x * 1103515245 + 12345) % 2147483648; s += h[x % 16]; if (i === 3) s += "…"; } return s; }
  var LB = { holders: [[4820000, 5000, "DIAMOND"], [3960000, 3000, "DIAMOND"], [3105000, 2000, "DIAMOND"], [2240000, 1000, "DIAMOND"], [1980500, 900, "DIAMOND"], [1450000, 800, "DIAMOND"]], referrers: [["$182,400", 5000, "LEGEND"], ["$126,950", 3000, "LEGEND"], ["$98,300", 2000, "EPIC"], ["$64,120", 1000, "EPIC"], ["$51,780", 900, "RARE"], ["$40,050", 800, "RARE"]] };
  $$("[data-lb]").forEach(function (lb) {
    lb.querySelector(".rungs").innerHTML = LB[lb.dataset.lb].map(function (r, i) {
      return '<div class="rung' + (i < 3 ? " r" + (i + 1) : "") + '"><span class="rk">' + (i + 1) + "</span><span>" + wallet(i + 1 + (lb.dataset.lb === "holders" ? 3 : 11)) + ' <span class="tier">' + r[2] + "</span></span><span>" + (typeof r[0] === "number" ? fmt(r[0]) + " $MOO" : r[0]) + '</span><span class="rw">$' + fmt(r[1]) + "</span></div>";
    }).join("");
  });

  /* ---------------- the base set: 9 flip cards ---------------- */
  var SET = [
    ["RWA ASSETS", "i-building", "Building an ecosystem focused on digital businesses across media, advertising, online platforms, and beyond.", "rare"],
    ["REVENUE MODEL", "i-trend", "A business-driven model designed to generate revenue through advertising, content, and digital services.", "epic"],
    ["TREASURY", "i-bank", "A treasury designed to manage ecosystem funds, support digital business expansion, and drive long-term growth.", "rare"],
    ["UTILITY", "i-zap", "Expanding $MOO utility with planned buybacks, token burns, and exclusive holder perks.", "lime"],
    ["STAKING", "i-layers", "5 tiers. One powerful staking ecosystem. From Bronze to Diamond, designed to reward long-term $MOO holders after TGE.", "epic"],
    ["NFT MEMBERSHIP", "i-ticket", "Only 500 GOLD NFTs. Exclusive membership designed to offer special access, community perks, and future RWA-related benefits.", "rare"],
    ["REWARDS", "i-gift", "Building a powerful rewards ecosystem with exclusive holder perks, exciting challenges, and new opportunities for the community.", "lime"],
    ["TRANSPARENCY", "i-eye", "Real progress. Clear communication. Keeping our community informed about RWA development, key milestones, and future plans.", "uncommon"],
    ["MORE TO COME...", "i-spark", "The herd never stops building! More RWA opportunities, expanded $MOO utility, and exciting new features are on the horizon.", "legend"]
  ];
  $("#set").innerHTML = SET.map(function (s, i) {
    var c = "var(--" + s[3] + ")";
    return '<button type="button" class="setcard deal" style="--r:' + c + ';--d:' + (i % 4) + '" aria-label="' + s[0] + ": " + s[2] + '"><div class="setcard__in">' +
      '<div class="s-front"><div class="s-face"><div class="s-no"><span>BASE SET</span><span>0' + (i + 1) + '/09</span></div><div class="s-icon"><span><svg><use href="#' + s[1] + '" /></svg></span></div><div class="s-name">' + s[0] + "<small>TAP TO FLIP</small></div></div></div>" +
      '<div class="s-back"><div class="s-face"><h4>' + s[0] + "</h4><p>" + s[2] + "</p></div></div>" +
      "</div></button>";
  }).join("");
  $$(".setcard").forEach(function (c) { c.addEventListener("click", function () { c.classList.toggle("on"); }); });

  /* ---------------- legendary drops (NFTs) ---------------- */
  var goldPct = CONFIG.goldClaimed / CONFIG.goldTotal * 100, accPct = CONFIG.accessClaimed / CONFIG.accessTotal * 100;
  $("#drops").innerHTML =
    '<div class="deal" style="--d:0">' + card({ cls: "card--rare", name: "GOLD NFT", gem: "01", img: A + "hero/nft-royal-cow-500.webp", alt: "GOLD NFT: the royal cow", type: "First collection · Premium", text: "The premium MOO.ARMY collection for early presale supporters.", stat: "500", statLabel: "SUPPLY", no: "SET 01" }) + "</div>" +
    '<div class="perks">' +
      '<div class="perk-col perk-col--gold"><span class="k">01 / FIRST COLLECTION</span><h3>500 GOLD NFTs</h3><ul><li><svg><use href="#i-cal" /></svg>Priority access to project events</li><li><svg><use href="#i-spark" /></svg>Future airdrop eligibility</li><li><svg><use href="#i-box" /></svg>Exclusive access to digital products</li><li class="hl"><svg><use href="#i-chart" /></svg>Equal share of the RWA Rewards Pool*</li></ul><div class="supply"><span>Claimed</span><b>' + CONFIG.goldClaimed + " / " + CONFIG.goldTotal + '</b></div><div class="mini-bar"><i style="width:' + Math.max(1, goldPct) + '%"></i></div></div>' +
      '<div class="then">THEN</div>' +
      '<div class="perk-col perk-col--access"><span class="k">02 / NEXT COLLECTION</span><h3>1,000 ACCESS NFTs</h3><ul><li><svg><use href="#i-cal" /></svg>Priority access to project events</li><li><svg><use href="#i-spark" /></svg>Future airdrop eligibility</li><li><svg><use href="#i-box" /></svg>Exclusive access to digital products</li></ul><div class="supply"><span>Unlocks when GOLD sells out</span><b>' + CONFIG.accessClaimed + " / " + CONFIG.accessTotal + '</b></div><div class="mini-bar"><i style="width:' + Math.max(1, accPct) + '%"></i></div></div>' +
    "</div>" +
    '<div class="deal" style="--d:1">' + card({ cls: "card--lime", name: "ACCESS NFT", gem: "02", art: '<img src="' + A + 'hero/nft-royal-cow-500.webp" alt="ACCESS NFT" style="filter:hue-rotate(70deg) saturate(1.2)" />', type: "Next collection · Community", text: "The follow-up collection, available after all 500 GOLD NFTs are claimed.", stat: "1,000", statLabel: "SUPPLY", no: "SET 02" }) + "</div>";

  /* ---------------- deck composition (tokenomics) ---------------- */
  var ALLOC = [
    ["PRESALE & COMMUNITY", 55, "#a1ff54", "Powering the 10-round $MOO presale, exclusive buying bonuses, and early community participation."],
    ["STAKING & REWARDS", 15, "#ffcf3f", "Supporting planned staking rewards, community incentives, and long-term participation in the $MOO ecosystem."],
    ["RWA ECOSYSTEM", 12, "#7fe8d6", "Allocated to support digital business expansion, strategic partnerships, technology integration, and the development of MOO.ARMY's RWA ecosystem."],
    ["CEX & DEX LIQUIDITY", 10, "#6bb8ff", "Reserved to support liquidity for planned CEX and DEX listings and expand $MOO's global market reach."],
    ["MARKETING & GROWTH", 5, "#ff9ae1", "Expanding $MOO's global visibility through strategic marketing campaigns, promotions, and MOO.ARMY community growth."],
    ["TREASURY & RESERVE", 3, "#d0874a", "A strategic reserve for the MOO.ARMY team, developers, operations, and future growth. Even bulls need a backup plan — and maybe a protein shake! 🐂"]
  ];
  $("#deckbar").innerHTML = ALLOC.map(function (a, i) { return '<button type="button" data-i="' + i + '" style="--c:' + a[2] + '" aria-label="' + a[0] + " " + a[1] + '%"><span>' + a[1] + "%</span></button>"; }).join("");
  $("#alloc").innerHTML = ALLOC.map(function (a, i) { return '<article class="ac deal" data-i="' + i + '" style="--c:' + a[2] + ";--d:" + (i % 3) + '" tabindex="0"><b><span class="n" data-to="' + a[1] + '">' + a[1] + "</span>%</b><h4>" + a[0] + "</h4><p>" + a[3] + "</p></article>"; }).join("");
  function hi(i) {
    $("#deckbar").classList.toggle("dim", i != null);
    $$("#deckbar button, #alloc .ac").forEach(function (b) { b.classList.toggle("hi", +b.dataset.i === i); });
  }
  $$("#deckbar button, #alloc .ac").forEach(function (el) {
    el.addEventListener("mouseenter", function () { hi(+el.dataset.i); }); el.addEventListener("mouseleave", function () { hi(null); });
    el.addEventListener("focus", function () { hi(+el.dataset.i); }); el.addEventListener("blur", function () { hi(null); });
  });

  /* ---------------- how to play: 3 rule cards ---------------- */
  $("#rules").innerHTML = [
    card({ cls: "card--uncommon", name: "GET A WALLET", gem: "01", img: A + "sections/howtobuy-wallet-hand.webp", type: "Step 1 · Setup", text: "Choose a compatible Web3 wallet, such as <b>MetaMask</b>, <b>Trust Wallet</b>, or <b>Coinbase Wallet</b>: all popular, easy-to-use options.", stat: "01", statLabel: "STEP", no: "RULE 01" }),
    card({ cls: "card--rare", name: "FUND YOUR WALLET", gem: "02", art: '<div class="coins4"><img src="' + A + 'crypto/coin-eth.webp" alt="" /><img src="' + A + 'crypto/coin-usdt.webp" alt="" /><img src="' + A + 'crypto/coin-bnb.webp" alt="" /><img src="' + A + 'crypto/coin-usdc.webp" alt="" /></div>', type: "Step 2 · Funding", text: "Add <b>ETH, BNB, USDT, or USDC</b> to your wallet to purchase $MOO. Keep some ETH or BNB for network fees, depending on your blockchain.", stat: "02", statLabel: "STEP", no: "RULE 02" }),
    card({ cls: "card--lime", name: "CONNECT & BUY", gem: "03", img: A + "characters/cow-thinking-hearts.webp", type: "Step 3 · Open your pack", text: "Connect your wallet, choose your payment method, enter your purchase amount, and confirm your $MOO transaction. You're all set: <b>welcome to the MOO Army!</b>", stat: "03", statLabel: "STEP", no: "RULE 03" })
  ].map(function (c, i) { return '<div class="deal" style="--d:' + i + '">' + c + "</div>"; }).join("");

  /* ---------------- rarity tiers (staking) ---------------- */
  var ST = [["BRONZE", 10, "7,500+", "common"], ["SILVER", 20, "15,000+", "uncommon"], ["GOLD", 30, "30,000+", "rare"], ["PLATINUM", 50, "75,000+", "epic"], ["DIAMOND", 75, "200,000+", "legend"]];
  $("#tiers5").innerHTML = ST.map(function (s, i) {
    return '<div class="slot deal" style="--step:' + i + ';--d:' + i + '">' + card({ cls: "card--" + s[3], name: s[0] + " TIER", gem: "T" + (i + 1), art: '<img src="' + A + 'props/steak.webp" alt="" />', type: "Staking tier · After TGE", text: "Stake <b>" + s[2] + " $MOO</b> to hold this rank.", stat: '<span class="n" data-to="' + s[1] + '">' + s[1] + '</span>%', statLabel: "TARGET APY", pips: i + 1 }) + "</div>";
  }).join("");

  /* ---------------- expansions (roadmap) ---------------- */
  var P = [
    ["roadmap-phase1-presale", "PRESALE & FOUNDATION", "Building the herd. Laying the foundation.", "Every powerful ecosystem starts with a strong foundation. MOO.ARMY is bringing together early supporters while developing the technology, tokenomics, and digital-first RWA strategy behind its next chapter.", ["Build and grow the global MOO.ARMY community.", "Run the 10-round $MOO presale with exclusive buying bonuses.", "Introduce referral rewards, leaderboards, and two NFT collections for eligible supporters: 500 GOLD NFTs and 1,000 ACCESS NFTs.", "Develop and test smart contracts, tokenomics, and the RWA ecosystem framework."]],
    ["roadmap-phase2-tge-listings", "TGE & LISTINGS", "From presale to the next chapter of $MOO.", "The mission moves forward as we prepare $MOO for its post-presale ecosystem. Our focus shifts toward token accessibility, staking opportunities, and expanding our presence in the crypto market.", ["Complete the presale and launch the Token Generation Event (TGE).", "Enable withdrawal of purchased $MOO tokens under the published distribution terms.", "Expand $MOO's global presence through planned CEX and DEX listings.", "Introduce 5 staking tiers, from Bronze to Diamond, and develop NFT membership benefits."]],
    ["roadmap-phase3-digital-rwa", "DIGITAL RWA EXPANSION", "From meme energy to real digital business.", "MOO.ARMY takes its RWA vision into the real world through opportunities in media, advertising, and online businesses. The goal is to develop revenue-generating operations that can support the ecosystem beyond market hype.", ["Identify digital business acquisition and partnership opportunities.", "Develop potential revenue streams through media, advertising, and digital services.", "Establish a treasury framework to support business expansion.", "Build operational transparency and ecosystem reporting processes."]],
    ["roadmap-phase4-long-term", "LONG-TERM GROWTH", "Beyond the hype. Built for the long run.", "The token launch is just the beginning. Our ambition is to take MOO.ARMY global, expanding digital business opportunities, unlocking greater $MOO utility, and uniting a powerful worldwide community. We're not building for the next bull run. We're building for the long run.", ["Expand the portfolio of digital businesses and potential revenue streams.", "Develop planned token buybacks, burns, and additional utility mechanisms.", "Explore treasury reinvestment and long-term business growth opportunities.", "Expand NFT benefits, community rewards, and ecosystem features."]]
  ];
  $("#packs").innerHTML = P.map(function (p, i) { return '<button type="button" class="xpack deal" role="tab" style="--d:' + i + '" data-i="' + i + '">' + (i === 0 ? '<span class="done">LIVE NOW</span>' : "") + '<img src="' + A + "sections/" + p[0] + '.webp" alt="" loading="lazy" /><b>EXPANSION ' + (i + 1) + "</b><span>" + p[1] + "</span></button>"; }).join("");
  var curX = -1;
  function showX(i, still) {
    if (i === curX) return; curX = i;
    $$(".xpack").forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", k === i); });
    var p = P[i], d = $("#xdetail");
    d.innerHTML = '<img src="' + A + "sections/" + p[0] + '.webp" alt="Phase ' + (i + 1) + ": " + p[1] + '" /><div><div class="k">PHASE ' + (i + 1) + '</div><h3>' + p[1] + '</h3><div class="s">' + p[2] + '</div><p class="p">' + p[3] + "</p><ul>" + p[4].map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul></div>";
    if (!still && M.replay) M.replay(d, "in");
  }
  $$(".xpack").forEach(function (b) { b.addEventListener("click", function () { showX(+b.dataset.i); }); });
  showX(0, true);

  /* ---------------- rulebook (FAQ) ---------------- */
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
    ["Where can I find official info & support?", "Use the official MOO.ARMY website, Whitepaper, and verified community channels for project updates and support. Our support team is available 24/7: email support@moo.army or Telegram @MooCallCenter."]
  ];
  $("#qa").innerHTML = FAQ.map(function (f, i) { return '<details class="q"' + (i === 0 ? " open" : "") + '><summary><span class="n">' + (i + 1 < 10 ? "0" : "") + (i + 1) + "</span>" + f[0] + '<i><svg><use href="#i-plus" /></svg></i></summary><div class="q__a"><p>' + f[1] + "</p></div></details>"; }).join("");
  $$(".q").forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) $$(".q").forEach(function (o) { if (o !== d) o.open = false; }); }); });
  $("#faqSide").insertAdjacentHTML("afterbegin", card({ cls: "card--epic", name: "THE ADVISOR", gem: "?", img: A + "characters/cow-soldier-thinking.webp", alt: "Thinking soldier cow", type: "Support · Always on duty", text: "Answers questions <b>24/7</b>. Never DMs you first. Never asks for your keys.", stat: "24/7", statLabel: "SUPPORT", no: "FAQ 12" }));

  tiltAll(document);

  /* ---------------- deal-in reveals (visible at rest) ---------------- */
  var deals = $$(".deal");
  if ("IntersectionObserver" in window && !reduce) {
    var vh = window.innerHeight;
    deals.forEach(function (el) { if (el.getBoundingClientRect().top > vh) el.classList.add("pre"); });
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove("pre"); io.unobserve(x.target); } }); }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    deals.forEach(function (el) { io.observe(el); });
  }
  var once = [
    ["#deckbar", function () { $$("#deckbar button").forEach(function (b, i) { setTimeout(function () { b.style.flexBasis = ALLOC[i][1] + "%"; }, i * 90); }); $$("#alloc .n").forEach(function (n) { M.countUp && M.countUp(n, +n.dataset.to, { from: 0, duration: 1200 }); }); }],
    ["#tiers5", function () { $$("#tiers5 .n").forEach(function (n, i) { setTimeout(function () { M.countUp && M.countUp(n, +n.dataset.to, { from: 0, duration: 1100 + i * 150 }); }, i * 110); }); }],
    ["[data-lb='holders']", function (el) { el.classList.add("in"); }],
    ["[data-lb='referrers']", function (el) { el.classList.add("in"); }],
    ["#flips", function () { if (reduce) return; $$(".flip").forEach(function (f, i) { setTimeout(function () { f.classList.add("on"); setTimeout(function () { f.classList.remove("on"); }, 1600); }, 700 + i * 160); }); }]
  ];
  if ("IntersectionObserver" in window) {
    once.forEach(function (o) { var el = $(o[0]); if (!el) return; var ob = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o[1](el); ob.disconnect(); } }, { threshold: 0.3 }); ob.observe(el); });
  } else once.forEach(function (o) { var el = $(o[0]); el && o[1](el); });
  if (!("IntersectionObserver" in window)) $$("#deckbar button").forEach(function (b, i) { b.style.flexBasis = ALLOC[i][1] + "%"; });
})();
