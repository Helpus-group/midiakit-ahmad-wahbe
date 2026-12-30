/* Fundos com forma e textura, em canvas 2D (funcionam sem placa de vídeo).
   <div class="fundo"><canvas data-forma="contorno" data-cor="r,g,b"></canvas></div>
   Só o que está na tela é desenhado. */
(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, toque = matchMedia("(hover: none)").matches, T = Math.PI * 2;
  const az = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sv = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const ruido = (x, y, t) => (Math.sin(x * 1.7 + t) + Math.sin(y * 2.1 - t * .8 + x * .6) + Math.sin((x + y) * 1.1 + t * .6) + Math.sin(Math.hypot(x - 1.4, y - .7) * 2.6 - t)) / 4;
  const mouse = { x: -9, y: -9 }; addEventListener("pointermove", e => { if (e.pointerType !== "touch") { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true });

  const F = {
    /* curvas de nível que incham perto do ponteiro (Contour) */
    contorno(c, w, h, t, e, r) {
      const s = w < 760 ? 11 : 14, nx = Math.ceil(w / s) + 1, ny = Math.ceil(h / s) + 1, v = e.v && e.v.length === nx * ny ? e.v : (e.v = new Float32Array(nx * ny)), px = mouse.x - r.left, py = mouse.y - r.top;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const X = x * s, Y = y * s, d = ((X - px) ** 2 + (Y - py) ** 2) / 48000; v[y * nx + x] = ruido(X / 330 + Math.sin(Y / 260 + t * .035), Y / 300, t * .085) + (d < 6 ? .38 * Math.exp(-d) : 0); }
      for (let n = -7; n <= 9; n++) {
        const L = n * .115; c.strokeStyle = `rgba(${c.canvas.dataset.cor},${n % 3 ? .42 : .9})`; c.lineWidth = n % 3 ? 1 : 1.8; c.beginPath();
        for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
          const i = y * nx + x, a = v[i] - L, b = v[i + 1] - L, d = v[i + nx] - L, g = v[i + nx + 1] - L, k = (a > 0) + (b > 0) * 2 + (g > 0) * 4 + (d > 0) * 8; if (!k || k === 15) continue;
          const X = x * s, Y = y * s, p = []; if ((a > 0) !== (b > 0)) p.push(X + s * a / (a - b), Y); if ((b > 0) !== (g > 0)) p.push(X + s, Y + s * b / (b - g)); if ((d > 0) !== (g > 0)) p.push(X + s * d / (d - g), Y + s); if ((a > 0) !== (d > 0)) p.push(X, Y + s * a / (a - d));
          for (let q = 0; q + 3 < p.length; q += 4) { c.moveTo(p[q], p[q + 1]); c.lineTo(p[q + 2], p[q + 3]); }
        }
        c.stroke();
      }
      /* as linhas somem atrás dos textos pequenos */
      const livre = e.livre || (e.livre = [...c.canvas.closest("section").querySelectorAll(".release p, .asas a, .agora, .acoes, .giro-i, .nomes a, .set-b, .hero-e, .hero-d")]);
      c.save(); c.globalCompositeOperation = "destination-out"; c.shadowColor = "#000"; c.shadowBlur = 26; c.fillStyle = "rgba(0,0,0,.92)";
      for (const q of livre) { const b = q.getBoundingClientRect(); if (b.width && b.bottom > r.top && b.top < r.bottom) c.fillRect(b.left - r.left - 4, b.top - r.top - 2, b.width + 8, b.height + 4); }
      c.restore();
    }
  };
  const lista = [...document.querySelectorAll("canvas[data-forma]")].map(c => ({ c, x: c.getContext("2d"), f: F[c.dataset.forma], e: {}, on: false, w: 0, h: 0 }));
  const io = new IntersectionObserver(es => es.forEach(q => { const o = lista.find(l => l.c === q.target); o.on = q.isIntersecting; }), { rootMargin: "5% 0px" });
  const medir = o => { const d = toque ? Math.min(1.5, devicePixelRatio) : Math.min(1.25, devicePixelRatio || 1); o.w = o.c.clientWidth; o.h = o.c.clientHeight; o.c.width = o.w * d; o.c.height = o.h * d; o.x.setTransform(d, 0, 0, d, 0, 0); pinta(o, 9); };
  const pinta = (o, t) => { if (!o.w || !o.h) return; o.x.clearRect(0, 0, o.w, o.h); o.f(o.x, o.w, o.h, t, o.e, o.c.dataset.forma === "contorno" ? o.c.getBoundingClientRect() : null); };
  lista.forEach(o => { io.observe(o.c); new ResizeObserver(() => medir(o)).observe(o.c); });
  let antes = 0; const passo = 30;
  if (!calmo) requestAnimationFrame(function q(ms) { requestAnimationFrame(q); if (document.hidden || ms - antes < passo || document.documentElement.classList.contains("abrindo")) return; antes = ms; for (const o of lista) if (o.on) pinta(o, ms / 1000 + 9); });
})();
