/* Abertura: as curvas de nível saem da logo, abrem o rosto em negativo e, na segunda onda, revelam a hero. Canvas 2D, sem WebGL.
   Clique, Enter ou Esc pula. Link com # e "movimento reduzido" não passam por aqui. */
window.ABERTURA = new Promise(pronta => {
  const raiz = document.documentElement, caixa = document.querySelector("#abre"), foto = document.querySelector(".hero-foto");
  const fora = () => { raiz.classList.remove("abrindo"); caixa.remove(); pronta(); };
  if (location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return fora();
  const cv = caixa.firstElementChild, T = Math.PI * 2, lim = x => Math.min(1, Math.max(0, x)), sai = t => 1 - Math.pow(1 - t, 3), vai = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let c = cv.getContext("2d"); history.scrollRestoration = "manual"; scrollTo(0, 0); raiz.classList.add("abrindo");
  const neg = new Image(); neg.src = "assets/v5/abre.webp";
  const logo = LOGO.w, W = document.createElement("canvas"); W.width = 480; W.height = 480 * logo.v[1] / logo.v[0]; { const x = W.getContext("2d"); x.scale(480 / logo.v[0], 480 / logo.v[0]); x.fillStyle = "#0d0312"; x.fill(new Path2D(logo.d.join(" ")), "evenodd"); }
  let w, h, r, cx, cy, R, d, cena; const medir = () => { cena = null; d = matchMedia("(hover: none)").matches ? Math.min(1.5, devicePixelRatio || 1) : 1; w = innerWidth; h = caixa.clientHeight; cv.width = w * d; cv.height = h * d; r = foto.getBoundingClientRect(); cx = r.left + r.width * .485; cy = r.top + r.height * .215; R = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.32; };
  medir(); addEventListener("resize", medir);
  /* uma curva fechada e irregular; k desloca a forma aos poucos, como num mapa de relevo */
  const curva = (raio, k, t) => { c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * T, q = raio * (1 + .13 * Math.sin(a * 2 + k * .16 + t * .5) + .08 * Math.sin(a * 3 - k * .22 - t * .4) + .035 * Math.sin(a * 5 + k * .3 + t * .7)); c[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } c.closePath(); };
  const montar = () => {
    const o = document.createElement("canvas"), tela = c; o.width = w * d; o.height = h * d; c = o.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = "#26022e"; c.fillRect(0, 0, w, h);
    c.lineWidth = 1.2; const passo = Math.max(w, h) / 17; for (let k = 0; k < 20; k++) { curva(passo * (k + 1.6), k, 2); c.strokeStyle = `rgba(206,62,224,${k % 3 ? .35 : .75})`; c.stroke(); }
    c.drawImage(neg, r.left, r.top, r.width, r.height); const g = c.createLinearGradient(0, h * .55, 0, h); g.addColorStop(0, "rgba(38,2,46,0)"); g.addColorStop(1, "rgba(38,2,46,.92)"); c.fillStyle = g; c.fillRect(0, h * .55, w, h * .45); c = tela; return o;
  };
  const T1 = 1250, T2 = 950, T3 = 480, T4 = 1250; let zero = 0, virou = 0, avisou = false, fim = false, pular = false;
  const pronto = Promise.race([Promise.all([neg.decode(), foto.decode()]).catch(() => {}), new Promise(o => setTimeout(o, 5000))]); let carregou = false; pronto.then(() => carregou = true);
  const salta = e => { if (e.type === "keydown" && !["Escape", "Enter", " "].includes(e.key)) return; pular = true; }; caixa.addEventListener("click", salta); addEventListener("keydown", salta);
  const acaba = () => { if (fim) return; fim = true; removeEventListener("resize", medir); removeEventListener("keydown", salta); fora(); };
  setTimeout(acaba, 12000);
  requestAnimationFrame(function quadro(ms) {
    if (fim) return; requestAnimationFrame(quadro); if (!zero) zero = ms; const t = ms - zero, s = t / 1000;
    if (!virou && carregou && (t > T1 || pular)) virou = ms; if (pular && virou && ms - virou < T2 + T3) virou = ms - T2 - T3;
    const u = virou ? ms - virou : 0, b = vai(lim(u / T2)), e = vai(lim((u - T2 - T3) / T4)), passo = Math.max(w, h) / 17;
    c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = "source-over"; c.fillStyle = "#fdf7fe"; c.fillRect(0, 0, w, h);
    if (b < 1) {                                                   /* 1. papel branco, linhas saindo da logo */
      const abre = sai(lim(t / 1500)) * R * 1.1; for (let k = 0; k < 20; k++) { const q = (k + (s * .55) % 1) * passo * .8 + passo * .9; if (q > abre) break; curva(q, k - Math.floor(s * .55), s); c.lineWidth = (k - Math.floor(s * .55)) % 3 ? 1 : 2; c.strokeStyle = `rgba(164,44,196,${.9 * lim((abre - q) / (passo * 2)) * lim((q - passo * .7) / passo)})`; c.stroke(); }
      const L = Math.min(150, w * .3), z = L / logo.v[0] * (1 + b * .6) * (.86 + .14 * sai(lim(t / 700))); c.save(); c.globalAlpha = lim(t / 350); c.drawImage(W, cx - logo.v[0] * z / 2, cy - logo.v[1] * z / 2, logo.v[0] * z, logo.v[1] * z); c.restore();
    }
    if (b > 0 && neg.naturalWidth) {                               /* 2. a primeira onda abre o negativo (cena montada uma vez só) */
      if (!cena) cena = montar(); const z = 1.16 - .16 * sai(lim(u / (T2 + T3))), poe = () => c.drawImage(cena, cx - cx * z, cy - cy * z, w * z, h * z);
      if (b < 1) { c.fillStyle = "#d850ea"; curva(R * b, 0, s); c.fill(); c.save(); curva(R * Math.max(0, b * 1.12 - .12), 1, s); c.clip(); poe(); c.restore(); } else poe();
    }
    if (e > 0) {                                                   /* 3. a segunda onda deixa ver a hero, com as linhas na frente */
      if (!avisou) { avisou = true; pronta(); }
      for (let k = 6; k > 0; k--) { curva(R * e + passo * .42 * k * lim(e * 6), k, s); c.lineWidth = k % 3 ? 1.2 : 2.2; c.strokeStyle = `rgba(255,214,252,${1 - k / 7})`; c.stroke(); }
      c.fillStyle = "#ffd6fc"; curva(R * e, 0, s); c.fill(); c.globalCompositeOperation = "destination-out"; curva(R * Math.max(0, e * 1.06 - .035), 1, s); c.fill();
      if (e >= 1) acaba();
    }
  });
});
