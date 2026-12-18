/* Oz-Vitrine · moteur des fêtes, commun à tous les sites ozvitrine.github.io
   - décor selon la date (guirlande + particules), réglé par /assets/fetes-config.json
   - section « fêtes » là où la page contient <div data-oz-fetes></div>
   - bouton « Mode fêtes : ON / OFF » (choix mémorisé pour tous les sites)
   Inclure dans le <head>, sans defer :  <script src="/assets/oz-fetes.js"></script>
   Aperçu d'une fête : ?fete=noel   ·   aperçu d'un brouillon de l'admin : ?apercu=1            */
(function () {
  "use strict";
  var W = window, D = document, ROOT = "https://ozvitrine.github.io";
  var THEMES = {"nouvel-an": {"name": "Nouvel An", "emoji": "🥂", "main": "#b8891c", "acc": "#ffd76a", "lights": ["#ffd24a", "#ffffff", "#e8c26b"], "fx": "confetti", "fxc": ["#ffd76a", "#f5f5f5", "#c9a227", "#e8e8e8"]}, "carnaval": {"name": "Mardi gras & carnaval", "emoji": "🎭", "main": "#7b2ff7", "acc": "#ffd24a", "lights": ["#ff3b8d", "#ffd24a", "#3fd4c8", "#7b2ff7"], "fx": "confetti", "fxc": ["#ff3b8d", "#ffd24a", "#3fd4c8", "#7b2ff7", "#ff8a3d"]}, "rois": {"name": "Galette & Chandeleur", "emoji": "👑", "main": "#a0522d", "acc": "#ffd76a", "lights": ["#ffd24a", "#ffb347"], "fx": "glyph", "fxc": ["#ffd76a", "#ffe9a8"], "glyphs": ["★", "✦"]}, "valentin": {"name": "Saint-Valentin", "emoji": "💘", "main": "#d6245a", "acc": "#ff9cbc", "lights": ["#ff3b6b", "#ff9cbc", "#ffffff"], "fx": "glyph", "fxc": ["#ff3b6b", "#ff7aa2", "#ffc2d4"], "glyphs": ["❤", "♥"]}, "paques": {"name": "Pâques & printemps", "emoji": "🐣", "main": "#3f9e6a", "acc": "#ffe08a", "lights": ["#ffe08a", "#a8e6cf", "#ffb7d5", "#b5c7ff"], "fx": "petal", "fxc": ["#ffd1e0", "#fff3b0", "#c8f0d8", "#d6e0ff"]}, "meres": {"name": "Fête des mères", "emoji": "💐", "main": "#c2416b", "acc": "#ffc2d4", "lights": ["#ff7aa2", "#ffc2d4", "#ffffff"], "fx": "petal", "fxc": ["#ff9cbc", "#ffc2d4", "#ffe1ea"]}, "musique": {"name": "Fête de la musique", "emoji": "🎶", "main": "#e0703f", "acc": "#ffd24a", "lights": ["#ff3b3b", "#ffd24a", "#3fd46b", "#4aa8ff"], "fx": "glyph", "fxc": ["#ffd24a", "#ff8a3d", "#4aa8ff", "#3fd46b"], "glyphs": ["♪", "♫", "♬"]}, "peres": {"name": "Fête des pères", "emoji": "👔", "main": "#2f6fb5", "acc": "#9cc7ff", "lights": ["#4aa8ff", "#ffffff", "#ffd24a"], "fx": "glyph", "fxc": ["#9cc7ff", "#ffd76a"], "glyphs": ["✦", "★"]}, "juillet": {"name": "14 juillet", "emoji": "🎆", "main": "#1f4fb5", "acc": "#ff6b6b", "lights": ["#2f5bff", "#ffffff", "#ff3b3b"], "fx": "confetti", "fxc": ["#2f5bff", "#ffffff", "#ff3b3b"]}, "ete": {"name": "L'été", "emoji": "☀️", "main": "#e8891c", "acc": "#ffd24a", "lights": ["#ffd24a", "#ffb347", "#ff8a3d"], "fx": "rise", "fxc": ["#ffd24a", "#ffb347", "#fff2c4"]}, "rentree": {"name": "La rentrée", "emoji": "🍂", "main": "#b5542a", "acc": "#f2b66d", "lights": ["#e8891c", "#c0562f", "#ffd24a"], "fx": "petal", "fxc": ["#d9772b", "#b5542a", "#e8b04a", "#8a3b26"]}, "halloween": {"name": "Halloween", "emoji": "🎃", "main": "#e2591b", "acc": "#ffa24a", "lights": ["#ff7a1a", "#9b4dff", "#7dff6a"], "fx": "glyph", "fxc": ["#ff8a2a", "#b07cff"], "glyphs": ["🎃", "✦", "🦇"]}, "noel": {"name": "Noël", "emoji": "🎄", "main": "#c8202e", "acc": "#ffd24a", "lights": ["#ff3b3b", "#ffd24a", "#3fd46b", "#4aa8ff", "#ff8a3d"], "fx": "snow", "fxc": ["#ffffff"]}}, ORDER = ["nouvel-an", "carnaval", "rois", "valentin", "paques", "meres", "musique", "peres", "juillet", "ete", "rentree", "halloween", "noel"];

  /* ---------- 1. Mode fêtes ON / OFF (ne touche qu'au décor des fêtes) ---------- */
  var off = false;
  try { off = localStorage.getItem("oz-fetes-mode") === "off"; } catch (e) {}
  W.__OZ_FETES_OFF = off;
  var RM = W.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 2. Styles ---------- */
  var css = [
    ".oz-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9990}",
    ".oz-lights{position:absolute;left:0;right:0;bottom:-16px;height:20px;pointer-events:none;z-index:5}",
    ".oz-lights.fixed{position:fixed;top:-6px;bottom:auto;z-index:9991}",
    ".oz-lights svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}",
    ".oz-b{position:absolute;top:5px;width:8px;height:12px;border-radius:50% 50% 50% 50%/40% 40% 60% 60%;transform:translateX(-50%);animation:oz-tw 2.4s ease-in-out infinite}",
    ".oz-b::before{content:'';position:absolute;top:-3px;left:2px;width:4px;height:4px;background:#2a2a2a;border-radius:1px}",
    "@keyframes oz-tw{0%,100%{opacity:1;filter:brightness(1.15)}50%{opacity:.45;filter:brightness(.7)}}",
    ".oz-anim{position:fixed;right:16px;bottom:18px;z-index:9995;display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(15,12,10,.88);color:#fff;font:700 .78rem/1 system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.35);backdrop-filter:blur(6px)}",
    ".oz-anim:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}",
    ".oz-anim .dot{width:9px;height:9px;border-radius:50%;background:#3fd46b;box-shadow:0 0 8px #3fd46b}",
    ".oz-anim.is-off .dot{background:#888;box-shadow:none}",
    "@media(max-width:900px){.oz-anim{right:10px;padding:9px 13px}}",
    ".oz-fetes{--f-main:#c8202e;--f-acc:#ffd24a;--f-bg:#0f1420;--f-ink:#eef1f7;position:relative;padding:clamp(56px,8vw,96px) 0;color:var(--f-ink);overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,var(--f-main) 32%,var(--f-bg)),var(--f-bg) 62%);border-radius:0}",
    ".oz-fetes.round{border-radius:26px;margin:40px auto;width:min(1180px,94vw)}",
    ".oz-fetes::before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 15% 0%,color-mix(in srgb,var(--f-main) 45%,transparent),transparent 55%),radial-gradient(ellipse at 90% 100%,color-mix(in srgb,var(--f-acc) 22%,transparent),transparent 55%)}",
    ".oz-fetes .w{position:relative;width:min(1120px,90%);margin:0 auto}",
    ".oz-fetes .ey{font:800 .76rem/1.4 system-ui,sans-serif;letter-spacing:.28em;text-transform:uppercase;color:var(--f-acc);display:flex;gap:12px;flex-wrap:wrap;align-items:center}",
    ".oz-fetes .ct{display:inline-block;padding:5px 12px;border-radius:999px;background:var(--f-main);color:#fff;letter-spacing:.12em}",
    ".oz-fetes .ct:empty{display:none}",
    ".oz-fetes h2{font-size:clamp(2rem,4.8vw,3.8rem);line-height:1.05;margin:16px 0;max-width:20ch;font-weight:800;letter-spacing:-.01em}",
    ".oz-fetes h2 em{font-style:normal;color:var(--f-acc)}",
    ".oz-fetes .ld{max-width:62ch;font-size:1.05rem;opacity:.86}",
    ".oz-fetes .cs{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px;margin-top:32px}",
    ".oz-fetes .c{position:relative;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:24px 24px 22px;overflow:hidden}",
    ".oz-fetes .c::after{content:'';position:absolute;top:0;right:22px;width:14px;height:100%;background:linear-gradient(90deg,transparent 0 3px,var(--f-main) 3px 11px,transparent 11px);opacity:.85}",
    ".oz-fetes .c .i{font-size:1.9rem;line-height:1}.oz-fetes .c h3{font-size:1.15rem;margin:12px 0 6px;padding-right:26px}.oz-fetes .c p{opacity:.82;font-size:.95rem;padding-right:26px;margin:0}",
    ".oz-fetes .bt{display:inline-flex;margin-top:28px;padding:13px 22px;border-radius:999px;background:var(--f-main);color:#fff;font:800 .82rem/1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;text-decoration:none}",
    "@media (prefers-reduced-motion:reduce){.oz-b{animation:none}}"
  ].join("\n");
  try { var sh = new CSSStyleSheet(); sh.replaceSync(css); D.adoptedStyleSheets = D.adoptedStyleSheets.concat([sh]); }
  catch (e) { var st = D.createElement("style"); st.id = "oz-fetes-css"; st.textContent = css; (D.head || D.documentElement).appendChild(st); }

  /* ---------- 3. Calendrier ---------- */
  var DT = function (y, m, d) { return new Date(y, m - 1, d); };
  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h - 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return DT(y, mo, da); }
  var add = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  function lastSun(y, m) { var d = DT(y, m + 1, 0); while (d.getDay()) d = add(d, -1); return d; }
  function nthSun(y, m, n) { var d = DT(y, m, 1); while (d.getDay()) d = add(d, 1); return add(d, 7 * (n - 1)); }
  function meres(y) { var l = lastSun(y, 5), p = add(easter(y), 49); return +l === +p ? nthSun(y, 6, 1) : l; }
  var R = {
    "nouvel-an": function (y) { return [DT(y, 12, 26), DT(y + 1, 1, 1), DT(y + 1, 1, 5), "le Nouvel An", "Bonne année !"]; },
    "carnaval": function (y) { var mg = add(easter(y), -47); return [add(mg, -7), mg, mg, "Mardi gras", "C'est Mardi gras !"]; },
    "rois": function (y) { return [DT(y, 1, 6), DT(y, 2, 2), DT(y, 2, 2), "la Chandeleur", "C'est la Chandeleur !"]; },
    "valentin": function (y) { return [DT(y, 2, 3), DT(y, 2, 14), DT(y, 2, 14), "la Saint-Valentin", "Joyeuse Saint-Valentin !"]; },
    "paques": function (y) { var e = easter(y); return [add(e, -10), e, add(e, 1), "Pâques", "Joyeuses Pâques !"]; },
    "meres": function (y) { var m = meres(y); return [add(m, -10), m, m, "la fête des mères", "Bonne fête maman !"]; },
    "musique": function (y) { return [DT(y, 6, 18), DT(y, 6, 21), DT(y, 6, 21), "la fête de la musique", "C'est la fête de la musique !"]; },
    "peres": function (y) { var p = nthSun(y, 6, 3); return [add(p, -7), p, p, "la fête des pères", "Bonne fête papa !"]; },
    "juillet": function (y) { return [DT(y, 7, 8), DT(y, 7, 14), DT(y, 7, 14), "le 14 juillet", "Bonne fête nationale !"]; },
    "ete": function (y) { return [DT(y, 6, 22), DT(y, 6, 21), DT(y, 8, 31), "l'été", "Bel été !"]; },
    "rentree": function (y) { return [DT(y, 9, 1), DT(y, 9, 1), DT(y, 9, 30), "la rentrée", "Bonne rentrée !"]; },
    "halloween": function (y) { return [DT(y, 10, 15), DT(y, 10, 31), DT(y, 10, 31), "Halloween", "Joyeux Halloween !"]; },
    "noel": function (y) { return [DT(y, 12, 1), DT(y, 12, 25), DT(y, 12, 25), "Noël", "Joyeux Noël !"]; }
  };
  var now = new Date(), today = DT(now.getFullYear(), now.getMonth() + 1, now.getDate()), Y = today.getFullYear();
  var qs = new URLSearchParams(location.search);

  function md(y, s) { var p = s.split("-").map(Number); return DT(y, p[0], p[1]); }
  function iso(s) { var p = s.split("-").map(Number); return DT(p[0], p[1], p[2]); }

  /* plage effective d'une fête intégrée, avec dates modifiées par l'admin (MM-JJ) */
  function range(k, y, cfg) {
    var r = R[k](y), f = (cfg.fetes || {})[k] || {};
    if (f.debut && f.fin) {
      var s = md(k === "nouvel-an" ? y : y, f.debut), e = md(y, f.fin);
      if (e < s) e = md(y + 1, f.fin);
      r = [s, f.jour ? md(e.getFullYear(), f.jour) : e, e, r[3], r[4]];
    }
    return r;
  }
  function active(k, cfg) { var f = (cfg.fetes || {})[k]; return !(f && f.actif === false); }

  function pick(cfg) {
    // 1) événements personnalisés en cours
    var ev = (cfg.evenements || []).filter(function (e) { return e.actif !== false && e.debut && e.fin; });
    for (var i = 0; i < ev.length; i++) { var s = iso(ev[i].debut), e = iso(ev[i].fin); if (today >= s && today <= e) return { ev: ev[i] }; }
    // 2) fêtes intégrées en cours
    for (var j = 0; j < ORDER.length; j++) { var k = ORDER[j]; if (!active(k, cfg)) continue;
      for (var y = Y - 1; y <= Y; y++) { var r = range(k, y, cfg); if (today >= r[0] && today <= r[2]) return { k: k, r: r }; } }
    // 3) la prochaine à venir (fête ou événement)
    var best = null;
    ORDER.forEach(function (k) { if (!active(k, cfg)) return; [Y, Y + 1].forEach(function (y) { var r = range(k, y, cfg); if (r[0] > today && (!best || r[0] < best.s)) best = { k: k, r: r, s: r[0] }; }); });
    ev.forEach(function (e) { var s = iso(e.debut); if (s > today && (!best || s < best.s)) best = { ev: e, s: s }; });
    return best;
  }

  /* ---------- 4. Guirlande ---------- */
  // la barre de menu en haut de page : large, peu haute, collée en haut
  function topBar() {
    var c = D.querySelectorAll("header,nav,#hdr,.topbar,.navbar,.nav,.header"), seen = [];
    for (var i = 0; i < c.length; i++) { var el = c[i];
      while (el && el !== D.body) { if (seen.indexOf(el) < 0) { seen.push(el); var r = el.getBoundingClientRect();
          if (r.width >= innerWidth * .6 && r.height > 24 && r.height < 170 && r.top < 80 && r.top > -10) return el; }
        el = el.parentElement; } }
    return null;
  }
  var cur = null, CFG = null, LASTSEL = null, TICKING = false;
  function lights() {
    var h = D.querySelector("[data-oz-lights]") || topBar();
    var old = D.querySelectorAll(".oz-lights"); for (var i = 0; i < old.length; i++) old[i].remove();
    if (!cur || cur.lights === false) return;
    var el = D.createElement("div"); el.className = "oz-lights"; el.setAttribute("aria-hidden", "true");
    if (h) { if (getComputedStyle(h).position === "static") h.style.position = "relative"; h.appendChild(el); }
    else { el.classList.add("fixed"); D.body.appendChild(el); }
    var w = el.clientWidth || innerWidth, n = Math.max(6, Math.round(w / 46)), L = cur.lights || ["#ffd24a"];
    var d = "M0 4"; for (var j = 0; j < n; j++) { var x0 = w * j / n, x1 = w * (j + 1) / n; d += " Q" + (x0 + x1) / 2 + " 12 " + x1 + " 4"; }
    el.innerHTML = '<svg aria-hidden="true"><path d="' + d + '" fill="none" stroke="#1c1c1c" stroke-width="1.6"/></svg>';
    for (var k = 0; k < n; k++) { var b = D.createElement("span"), c = L[k % L.length]; b.className = "oz-b"; b.style.left = (w * (k + .5) / n) + "px"; b.style.background = c; b.style.boxShadow = "0 0 10px 2px " + c; b.style.animationDelay = (-(k * .37) % 2.4) + "s"; el.appendChild(b); }
  }

  /* ---------- 5. Particules ---------- */
  var cv, g, P = [], Wd, Hd, last = 0;
  function initFx() {
    if (!cv) { cv = D.createElement("canvas"); cv.className = "oz-fx"; cv.setAttribute("aria-hidden", "true"); D.body.appendChild(cv); g = cv.getContext("2d"); }
    var r = Math.min(W.devicePixelRatio || 1, 2); Wd = innerWidth; Hd = innerHeight; cv.width = Wd * r; cv.height = Hd * r; g.setTransform(r, 0, 0, r, 0, 0);
    if (!cur || !cur.fx || cur.fx === "aucun") { P = []; g.clearRect(0, 0, Wd, Hd); return; }
    var n = Math.round((Wd < 700 ? 40 : 80) * (cur.fx === "glyph" ? .45 : 1)), fxc = cur.fxc || ["#fff"];
    P = []; for (var i = 0; i < n; i++) P.push({ x: Math.random() * Wd, y: Math.random() * Hd, r: .8 + Math.random() * 2.4, s: .3 + Math.random() * .9, p: Math.random() * 6.3, a: Math.random() * 6.3, c: fxc[Math.floor(Math.random() * fxc.length)], gl: cur.glyphs ? cur.glyphs[Math.floor(Math.random() * cur.glyphs.length)] : "★" });
  }
  function tick(t) {
    var dt = Math.min(50, t - last) / 16; last = t; g.clearRect(0, 0, Wd, Hd);
    if (cur && !D.hidden) { var fx = cur.fx;
      for (var i = 0; i < P.length; i++) { var q = P[i]; q.a += .03 * dt;
        if (fx === "rise") { q.y -= q.s * .6 * dt; if (q.y < -10) { q.y = Hd + 10; q.x = Math.random() * Wd; } } else { q.y += q.s * dt * (fx === "confetti" ? 1.4 : 1); if (q.y > Hd + 10) { q.y = -10; q.x = Math.random() * Wd; } }
        q.x += Math.sin(t / 1600 + q.p) * .4 * dt; g.save(); g.translate(q.x, q.y);
        if (fx === "snow") { g.fillStyle = "rgba(255,255,255,.9)"; g.shadowColor = "rgba(70,100,140,.55)"; g.shadowBlur = 3; g.globalAlpha = .5 + .5 * (q.r / 3.2); g.beginPath(); g.arc(0, 0, q.r, 0, 7); g.fill(); }
        else if (fx === "confetti") { g.rotate(q.a); g.scale(1, Math.sin(q.a * 1.7)); g.fillStyle = q.c; g.fillRect(-q.r * 1.6, -q.r, q.r * 3.2, q.r * 2); }
        else if (fx === "petal") { g.rotate(q.a * .5); g.fillStyle = q.c; g.globalAlpha = .85; g.beginPath(); g.ellipse(0, 0, q.r * 2.4, q.r * 1.3, 0, 0, 7); g.fill(); }
        else if (fx === "rise") { var rg = g.createRadialGradient(0, 0, 0, 0, 0, q.r * 5); rg.addColorStop(0, q.c); rg.addColorStop(1, "rgba(255,210,80,0)"); g.globalAlpha = .55; g.fillStyle = rg; g.beginPath(); g.arc(0, 0, q.r * 5, 0, 7); g.fill(); }
        else { g.rotate(Math.sin(q.a) * .4); g.fillStyle = q.c; g.globalAlpha = .85; g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 3; g.font = (10 + q.r * 6) + "px system-ui,serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(q.gl, 0, 0); }
        g.restore(); } }
    requestAnimationFrame(tick);
  }

  /* ---------- 6. Section « fêtes » ---------- */
  function esc(s) { return String(s == null ? "" : s); } // textes saisis par l'admin (propriétaire du site)
  function countTxt(day, label, greet) { var n = Math.round((day - today) / 864e5); return n > 0 ? "J-" + n + " avant " + label : greet; }
  function section(c, r) {
    var hosts = D.querySelectorAll("[data-oz-fetes]"); if (!hosts.length) return;
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (CFG.section === false || !c || c.afficher === false || !(c.h2 || c.lead || (c.cartes && c.cartes.length))) { h.innerHTML = ""; continue; }
      var cards = (c.cartes || []).map(function (x) { return '<div class="c"><div class="i" aria-hidden="true">' + esc(x[0]) + "</div><h3>" + esc(x[1]) + "</h3><p>" + esc(x[2]) + "</p></div>"; }).join("");
      var link = c.lien && c.lien.url ? '<a class="bt" href="' + esc(c.lien.url) + '">' + esc(c.lien.texte || "En savoir plus") + "</a>" : "";
      h.innerHTML = '<section class="oz-fetes' + (h.hasAttribute("data-round") ? " round" : "") + '" aria-live="polite"><div class="w"><p class="ey"><span>' + esc(c.eyebrow) + '</span><span class="ct">' + esc(r ? countTxt(r[1], r[3], r[4]) : "") + "</span></p><h2>" + esc(c.h2) + '</h2><p class="ld">' + esc(c.lead) + '</p><div class="cs">' + cards + "</div>" + link + "</div></section>";
      var s = h.firstChild; s.style.setProperty("--f-main", cur.main); s.style.setProperty("--f-acc", cur.acc);
      if (h.dataset.bg) s.style.setProperty("--f-bg", h.dataset.bg); if (h.dataset.ink) s.style.setProperty("--f-ink", h.dataset.ink);
    }
  }

  function render(sel) {
    if (CFG.actif === false && !qs.get("fete")) { cur = null; lights(); initFx(); section(null); return; }
    var r = null, c = null;
    if (sel && sel.ev) { var e = sel.ev; cur = { main: e.couleur || "#c8202e", acc: e.accent || "#ffd24a", lights: e.guirlande === false ? false : (e.lumieres || [e.couleur || "#ffd24a", e.accent || "#ffffff"]), fx: e.effet || "confetti", fxc: e.particules || [e.couleur || "#ffd24a", e.accent || "#ffffff"], glyphs: e.symboles };
      var day = iso(e.jour || e.fin); r = [iso(e.debut), day, iso(e.fin), e.nom, e.message || ("C'est " + e.nom + " !")]; c = e; }
    else if (sel) { var k = sel.k, f = (CFG.fetes || {})[k] || {}; var th = THEMES[k]; cur = { main: f.couleur || th.main, acc: f.accent || th.acc, lights: f.guirlande === false ? false : th.lights, fx: f.effet || th.fx, fxc: th.fxc, glyphs: th.glyphs }; r = sel.r || range(k, Y, CFG); if (r[2] < today) r = range(k, Y + 1, CFG); c = f; }
    else { cur = null; }
    var deco = cur; if (off) cur = null;
    lights(); initFx(); cur = deco; section(c, r);
    if (off) cur = null;
  }

  /* ---------- 7. Démarrage ---------- */
  function start(cfg) {
    CFG = cfg || {};
    var want = qs.get("fete"), sel = null;
    if (want) { if (THEMES[want]) sel = { k: want }; else { var e = (CFG.evenements || []).filter(function (x) { return x.id === want; })[0]; if (e) sel = { ev: e }; } }
    if (!sel) sel = pick(CFG);
    LASTSEL = sel; render(sel);
    W.addEventListener("resize", function () { clearTimeout(W.__ozft); W.__ozft = setTimeout(function () { render(LASTSEL); }, 150); });
    if (!RM && cv && !off) { TICKING = true; requestAnimationFrame(tick); }
    // bouton Mode fêtes ON/OFF
    if (!D.querySelector(".oz-anim") && !D.documentElement.hasAttribute("data-oz-no-toggle")) {
      var b = D.createElement("button"); b.type = "button"; b.className = "oz-anim" + (off ? " is-off" : ""); b.setAttribute("aria-pressed", String(!off));
      b.title = off ? "Réactiver le décor des fêtes" : "Couper le décor des fêtes (guirlande, neige, confettis…)";
      b.innerHTML = '<span class="dot" aria-hidden="true"></span>Mode fêtes : ' + (off ? "OFF" : "ON");
      b.addEventListener("click", function () {
        off = !off; W.__OZ_FETES_OFF = off;
        try { localStorage.setItem("oz-fetes-mode", off ? "off" : "on"); } catch (e) {}
        b.classList.toggle("is-off", off); b.setAttribute("aria-pressed", String(!off));
        b.innerHTML = '<span class="dot" aria-hidden="true"></span>Mode fêtes : ' + (off ? "OFF" : "ON");
        b.title = off ? "Réactiver le décor des fêtes" : "Couper le décor des fêtes (guirlande, neige, confettis…)";
        render(LASTSEL);
        if (!off && !RM && !TICKING && cv) { TICKING = true; requestAnimationFrame(tick); }
      });
      D.body.appendChild(b);
    }
  }
  function load() {
    var draft = null;
    if (qs.get("apercu") === "1") { try { draft = JSON.parse(localStorage.getItem("oz-fetes-brouillon") || "null"); } catch (e) {} }
    if (draft) return start(draft);
    var url = (location.hostname === "ozvitrine.github.io" ? "" : (W.OZ_FETES_ROOT != null ? W.OZ_FETES_ROOT : ROOT)) + "/assets/fetes-config.json";
    fetch(url, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).then(start, function () { start({}); });
  }
  W.OzFetes = { themes: THEMES, order: ORDER, range: function (k, y, c) { return range(k, y, c || CFG || {}); } };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", load); else load();
})();
