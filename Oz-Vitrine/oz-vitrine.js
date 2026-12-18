/* Oz-Vitrine : code bleu en fond (rouge aux croisements), néons lettre par lettre, apparitions au défilement */
(() => {
  const $ = s => document.querySelector(s), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  /* --- pluie de code --- */
  const cv = $("#cv"), cx = cv.getContext("2d");
  const GL = "01{}[]()<>=/;:+-*#$%&|!?~^ABCDEFabcdef0123456789アイウエオカキクケコサシスセソ";
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let W, H, CS, COLS, ROWS, CH, OCC, HEAD, streams = [], prevT = 0;
  const DIRS = [[0, 1], [0, 1], [0, -1], [1, 0], [-1, 0]];
  function mk(i) { const d = DIRS[i % DIRS.length], v = d[0] === 0;
    return { dx: d[0], dy: d[1], lane: Math.floor(rnd() * (v ? COLS : ROWS)), pos: rnd() * (v ? ROWS : COLS), len: 8 + Math.floor(rnd() * 22), sp: 6 + rnd() * 16 }; }
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    CS = W < 700 ? 14 : 17; COLS = Math.ceil(W / CS); ROWS = Math.ceil(H / CS);
    CH = new Uint8Array(COLS * ROWS).map(() => Math.floor(Math.random() * GL.length)); OCC = new Uint8Array(COLS * ROWS); HEAD = new Float32Array(COLS * ROWS);
    seed = 7; streams = Array.from({ length: W < 700 ? 40 : 80 }, (_, i) => mk(i)); }
  addEventListener("resize", size); size();
  function draw(t) {
    const dt = Math.min(.05, (t - prevT) / 1000 || 0); prevT = t;
    cx.fillStyle = "#03060d"; cx.fillRect(0, 0, W, H);
    const bg = cx.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .45, Math.max(W, H) * .7); bg.addColorStop(0, "rgba(20,60,140,.2)"); bg.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
    OCC.fill(0); HEAD.fill(0);
    for (let k = 0; k < 24; k++) CH[Math.floor(Math.random() * CH.length)] = Math.floor(Math.random() * GL.length);
    streams.forEach(s => { const v = s.dx === 0, span = v ? ROWS : COLS;
      s.pos += s.sp * 1.2 * dt; if (s.pos - s.len > span) { Object.assign(s, mk(Math.floor(rnd() * 5))); s.pos = -2; }
      const hp = Math.floor(s.pos);
      for (let j = 0; j < s.len; j++) { const q = hp - j; if (q < 0 || q >= span) continue;
        const al = s.dy === -1 || s.dx === -1 ? span - 1 - q : q, c = v ? s.lane : al, r = v ? al : s.lane;
        if (c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
        const i = r * COLS + c; OCC[i] |= v ? 1 : 2; HEAD[i] = Math.max(HEAD[i], 1 - j / s.len); } });
    cx.font = `${CS - 2}px ui-monospace,"Cascadia Code",Consolas,monospace`; cx.textAlign = "center"; cx.textBaseline = "middle";
    const reds = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const i = r * COLS + c, o = OCC[i]; if (!o) continue;
      if (o === 3) { reds.push(i); continue; } const h = HEAD[i];
      cx.fillStyle = h > .93 ? "rgba(220,240,255,.95)" : `rgba(${40 + 60 * h},${120 + 90 * h},255,${.15 + .75 * h})`;
      cx.fillText(GL[CH[i]], c * CS + CS / 2, r * CS + CS / 2); }
    reds.forEach(i => { const c = i % COLS, r = (i - c) / COLS, x = c * CS + CS / 2, y = r * CS + CS / 2, g = cx.createRadialGradient(x, y, 0, x, y, CS * 1.5);
      g.addColorStop(0, "rgba(255,40,60,.26)"); g.addColorStop(1, "rgba(255,40,60,0)"); cx.fillStyle = g; cx.fillRect(x - CS * 1.5, y - CS * 1.5, CS * 3, CS * 3); });
    cx.shadowColor = "#ff2a3d"; cx.shadowBlur = 14; cx.fillStyle = "#ff4d5e"; cx.font = `700 ${CS}px ui-monospace,"Cascadia Code",Consolas,monospace`;
    reds.forEach(i => { const c = i % COLS, r = (i - c) / COLS; cx.fillText(GL[CH[i]], c * CS + CS / 2, r * CS + CS / 2); });
    cx.shadowBlur = 0;
  }
  const hdr = $("#hdr");
  (function loop(t) { draw(t || 0);
    // pleine intensité sur l'accueil, atténué ensuite pour garder les textes lisibles
    cv.style.opacity = (1 - .5 * clamp(scrollY / innerHeight)).toFixed(3);
    hdr.classList.toggle("solid", scrollY > 40);
    requestAnimationFrame(loop); })();
  /* --- néons : allumage lettre par lettre puis vague de couleurs --- */
  function split(el) { el.innerHTML = [...el.textContent].map((ch, i) => `<span style="--d:${(i * .2).toFixed(2)}s">${ch}</span>`).join(""); }
  const neon = $("#neon"); if (neon) { split(neon); neon.classList.add("split"); }
  const foot = $(".bigfoot"); if (foot) { split(foot);
    new IntersectionObserver(es => es.forEach(e => foot.classList.toggle("lit", e.isIntersecting)), { threshold: .4 }).observe(foot); }
  /* --- apparition des cartes au défilement --- */
  const els = document.querySelectorAll("main .section-title, main .card, main .pricing-card, main .faq-list, main .contact-direct, main .contact-container");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
  els.forEach((el, i) => { el.classList.add("rv"); el.style.transitionDelay = (i % 3) * 90 + "ms"; io.observe(el); });
})();

/* --- Démonstration du mode fêtes : les effets ne jouent que dans le site d'exemple --- */
(() => {
  const scr = document.getElementById("fxScreen"); if (!scr) return;
  const site = scr.querySelector(".fx-site"), cv = document.getElementById("fxCanvas"), cx = cv.getContext("2d");
  const banner = document.getElementById("fxBanner"), title = document.getElementById("fxTitle"), text = document.getElementById("fxText"), cta = document.getElementById("fxCta");
  const btns = [...document.querySelectorAll("#fxBtns button")];
  const T = {
    noel: { b: "#7f1d1d", acc: "#fbbf24", fx: "snow", ban: "🎄 Horaires des fêtes : ouvert le 24 et le 31 jusqu'à 18 h", t: "Joyeux Noël !", p: "Coffrets cadeaux et commandes de fêtes à retirer en boutique.", c: "Commander" },
    an: { b: "#1e1b4b", acc: "#facc15", fx: "confetti", ban: "🥂 Bonne année ! -10 % sur votre première visite de janvier", t: "Bonne année " + (new Date().getFullYear() + (new Date().getMonth() >= 9 ? 1 : 0)), p: "Merci pour votre fidélité, toute l'équipe vous souhaite le meilleur.", c: "En profiter" },
    valentin: { b: "#831843", acc: "#fb7185", fx: "hearts", ban: "💝 Menu spécial Saint-Valentin le 14 février, sur réservation", t: "Pour la Saint-Valentin", p: "Un dîner, un bouquet, une attention : réservez votre moment à deux.", c: "Réserver" },
    paques: { b: "#14532d", acc: "#fde047", fx: "eggs", ban: "🐣 Chocolats de Pâques en vitrine dès maintenant", t: "Joyeuses Pâques", p: "Œufs, cloches et lapins en chocolat, faits maison.", c: "Voir la sélection" },
    musique: { b: "#3b0764", acc: "#c084fc", fx: "notes", ban: "🎶 21 juin : concert devant la boutique dès 19 h", t: "Fête de la musique", p: "Venez écouter les groupes du quartier, on s'occupe des boissons.", c: "Le programme" },
    halloween: { b: "#1c1917", acc: "#f97316", fx: "bats", ban: "🎃 Bonbons offerts aux enfants déguisés le 31 octobre", t: "Joyeux Halloween", p: "Frissons garantis… et douceurs pour tous les petits monstres.", c: "Venir déguisé" },
    off: { b: "#334155", acc: "#60a5fa", fx: null, ban: "", t: "Bienvenue chez vous", p: "Votre boutique de quartier, ouverte du mardi au samedi.", c: "Réserver" }
  };
  const ORDER = ["noel", "an", "valentin", "paques", "musique", "halloween"];
  // guirlande de l'exemple
  const gar = scr.querySelector(".fx-garland"), GC = ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#f97316"];
  gar.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="background:${GC[i % 5]};color:${GC[i % 5]};animation-delay:${(i % 4) * .35}s"></i>`).join("");
  let cur = "noel", P = [], W = 0, H = 0, last = 0, acc = 0, visible = false, auto = true, autoT = 0;
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = site.clientWidth; H = site.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  new ResizeObserver(size).observe(site); size();
  function apply(k) {
    cur = k; const t = T[k]; scr.dataset.t = k;
    site.style.setProperty("--b", t.b); site.style.setProperty("--acc", t.acc);
    banner.textContent = t.ban; title.textContent = t.t; text.textContent = t.p; cta.textContent = t.c;
    btns.forEach(b => b.classList.toggle("on", b.dataset.t === k)); P = [];
  }
  btns.forEach(b => b.onclick = () => { auto = false; apply(b.dataset.t); });
  const R = (a, b) => a + Math.random() * (b - a);
  function spawn(fx) {
    if (fx === "snow") return { x: R(0, W), y: -6, vx: R(-8, 8), vy: R(20, 55), r: R(1.2, 3.4), ph: R(0, 6) };
    if (fx === "confetti") return { x: R(0, W), y: -8, vx: R(-20, 20), vy: R(50, 110), w: R(4, 8), h: R(6, 12), a: R(0, 6), va: R(-6, 6), c: `hsl(${R(0, 360)},90%,60%)` };
    if (fx === "hearts") return { x: R(0, W), y: H + 10, vx: R(-10, 10), vy: -R(25, 60), s: R(12, 24), g: "❤", ph: R(0, 6), c: Math.random() < .5 ? "#fb7185" : "#f43f5e" };
    if (fx === "eggs") return { x: R(0, W), y: -20, vx: R(-6, 6), vy: R(30, 60), s: R(14, 24), g: ["🥚", "🌷", "🐣", "🌼"][Math.floor(R(0, 4))], a: R(-.4, .4), va: R(-1, 1) };
    if (fx === "notes") return { x: R(0, W), y: H + 10, vx: R(-12, 12), vy: -R(30, 60), s: R(14, 26), g: ["♪", "♫", "♬"][Math.floor(R(0, 3))], ph: R(0, 6), c: `hsl(${R(260, 320)},90%,75%)` };
    if (fx === "bats") { const l = Math.random() < .5; return { x: l ? -30 : W + 30, y: R(20, H * .6), vx: (l ? 1 : -1) * R(50, 100), vy: 0, s: R(16, 26), g: Math.random() < .85 ? "🦇" : "🎃", ph: R(0, 6) }; }
  }
  const RATE = { snow: 40, confetti: 30, hearts: 6, eggs: 5, notes: 6, bats: 2 };
  function burst() { const x = R(W * .15, W * .85), y = R(H * .15, H * .45), h = R(0, 360);
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, v = R(60, 140); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, spark: true, c: `hsl(${h + R(-20, 20)},100%,65%)` }); } }
  let fwT = 0;
  (function loop(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (visible) {
      if (auto && (autoT += dt) > 5) { autoT = 0; apply(ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]); }
      const fx = T[cur].fx; cx.clearRect(0, 0, W, H);
      if (fx) { acc += RATE[fx] * dt; while (acc >= 1) { acc--; P.push(spawn(fx)); } }
      if (fx === "confetti" && (fwT += dt) > 1.1) { fwT = 0; burst(); }
      P = P.filter(p => {
        if (p.spark) { p.vy += 60 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * .9;
          cx.globalAlpha = Math.max(0, p.life); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 2, 0, 7); cx.fill(); cx.globalAlpha = 1; return p.life > 0; }
        p.ph = (p.ph || 0) + dt * 2; p.x += (p.vx + Math.sin(p.ph) * 12) * dt; p.y += (p.vy + (fx === "bats" ? Math.cos(p.ph * 2) * 40 : 0)) * dt;
        if (p.r) { cx.fillStyle = "rgba(255,255,255,.9)"; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); }
        else if (p.w) { p.a += p.va * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore(); }
        else { cx.save(); cx.translate(p.x, p.y); if (p.a != null) { p.a += p.va * dt; cx.rotate(p.a); } cx.font = `${p.s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; cx.textAlign = "center"; cx.textBaseline = "middle";
          if (p.c) { cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 10; } cx.fillText(p.g, 0, 0); cx.restore(); }
        return p.y > -40 && p.y < H + 40 && p.x > -60 && p.x < W + 60;
      });
    }
    requestAnimationFrame(loop);
  })();
  new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting)).observe(scr);
  apply("noel");
})();
