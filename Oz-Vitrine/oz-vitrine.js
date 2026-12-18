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
