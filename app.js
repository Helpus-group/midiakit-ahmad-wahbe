(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t), sai = t => 1 - Math.pow(1 - t, 3);
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, K = window.KIT, raiz = document.documentElement;
  const lenis = !calmo && window.Lenis ? new Lenis({ lerp: .095, anchors: true }) : null;

  /* ---------- montagem ---------- */
  const svg = n => { const o = LOGO[n]; return `<svg viewBox="0 0 ${o.v[0]} ${o.v[1]}">${o.d.map(d => `<path fill-rule="evenodd" d="${d}"/>`).join("")}</svg>`; };
  $$("[data-w]").forEach(e => e.innerHTML = svg("w")); $$("[data-logo]").forEach(e => e.innerHTML = svg(e.dataset.logo));
  const alvo = u => /^http/.test(u) ? ' target="_blank" rel="noopener"' : "";
  ["#asa-e", "#asa-d"].forEach((q, l) => $(q).innerHTML = K.asas[l].map(([n, u], i) => `<a href="${u}"${alvo(u)} style="--i:${i}">${n}</a>`).join(""));
  const TIRAS = 7, tiras = $("#tiras"), molde = tiras.innerHTML; tiras.innerHTML = Array(TIRAS).fill(molde).join(""); const faixas = [...tiras.children];
  faixas.forEach((f, i) => f.style.clipPath = `inset(${i / TIRAS * 100}% -100vw ${100 - (i + 1) / TIRAS * 100 - .06}% -100vw)`);
  const DESVIO = [-.34, .42, -.2, .55, -.48, .26, -.6];
  /* onde já tocou: nome, foto e dados giram juntos como as faces de um cubo */
  $("#giro").innerHTML = K.palcos.map(p => `<h3><span>${p.casa}</span></h3>`).join(""); $("#giro-f").innerHTML = K.palcos.map(p => `<img src="assets/${p.foto}" alt="" loading="lazy">`).join(""); $("#giro-i").innerHTML = K.palcos.map(p => `<p>${p.evento}<br>${p.data}</p>`).join("");
  const zooms = [...$("#giro-f").children], levas = $$("#leva figure"), levaT = $("#leva-t"), leva = $("#leva");
  const giros = ["#giro", "#giro-i"].map(q => ({ e: $(q), f: [...$(q).children], h: 0 }));
  $$(".onda").forEach(e => { const t = e.textContent; e.setAttribute("aria-label", t); e.innerHTML = t.split(" ").map(w => `<span class="p" aria-hidden="true">${[...w].map(c => `<span>${c}</span>`).join("")}</span>`).join(" "); e._l = $$("span span", e); });
  const release = $("#release"), texto = $$("p", release).map(p => p.textContent.trim()).join("\n\n");
  $$("p", release).forEach(p => p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(" ")); const palavras = $$("span", release);
  const trilho = $("#trilho"), regua = $("#regua");
  trilho.innerHTML = K.sets.map((s, i) => `<button type="button" class="set ${s.f}" data-i="${i}" aria-label="Ouvir ${s.titulo}, ${s.data}"><figure><span class="set-q"><img src="assets/${s.foto}" style="object-position:${s.pos}" alt=""></span><span class="set-p"><svg viewBox="0 0 20 22"><path d="M1 0 20 11 1 22Z"/></svg></span></figure><span class="set-a">${s.min} min</span><span class="set-b">${s.titulo}</span></button>`).join("");
  regua.innerHTML = K.sets.map(s => `<span>${s.data}</span>`).join("");
  const cartoes = $$(".set"), datas = $$("span", regua);

  /* ---------- ações ---------- */
  let tA; const avisar = t => { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(tA); tA = setTimeout(() => a.classList.remove("on"), 2200); };
  const copiar = async (t, ok) => { try { await navigator.clipboard.writeText(t); avisar(ok); } catch { prompt("Copie o texto:", t); } };
  $("#copiar").onclick = () => copiar(texto, "Release copiado"); $("#email").onclick = $("#email-copia").onclick = () => copiar(K.email, "E-mail copiado");
  $("#ver-mais").onclick = e => { const a = release.classList.toggle("aberto"); e.currentTarget.textContent = a ? "Ver menos" : "Ver mais"; e.currentTarget.setAttribute("aria-expanded", a); };
  const dlg = $("#player"), telaP = $("#player-tela");
  function tocar(s) {
    const link = s.link || `https://www.youtube.com/watch?v=${s.yt}`;
    if (s.yt && /^(localhost|127\.|$)/.test(location.hostname)) return void open(link, "_blank", "noopener"); /* o YouTube recusa player em endereço local */
    if (dlg.open) dlg.close();
    $("#player-nome").textContent = s.titulo; $("#player-link").href = link; dlg.classList.toggle("som", !s.yt);
    telaP.innerHTML = s.yt ? `<iframe title="${s.titulo}" src="https://www.youtube-nocookie.com/embed/${s.yt}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`
      : `<iframe title="${s.titulo}" src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/${s.sc}&color=%23d63be8&auto_play=true&visual=false&hide_related=true&show_comments=false&show_teaser=false" allow="autoplay"></iframe>`;
    s.yt ? dlg.showModal() : dlg.show();
  }
  dlg.addEventListener("close", () => { if (!dlg.open) telaP.innerHTML = ""; }); $("#player-fecha").onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  addEventListener("keydown", e => { if (e.key === "Escape" && dlg.open) dlg.close(); });
  $$("[data-yt]").forEach(b => b.onclick = () => tocar({ yt: b.dataset.yt, titulo: b.dataset.nome }));
  let foco = -1; const rolar = y => lenis ? lenis.scrollTo(y) : scrollTo(0, y);
  const irPara = i => { const m = M.get(S.sets); rolar(m.t + (m.h - vh) * i / (K.sets.length - 1)); };
  cartoes.forEach((c, i) => c.onclick = () => i === foco ? tocar(K.sets[i]) : irPara(i)); $("#agora").onclick = () => tocar(K.sets[Math.max(0, foco)]);
  const paineis = $$("#sanfona .painel"), roda = v => v && !calmo && v.play().catch(() => {});
  const abrir = p => paineis.forEach(e => { const on = e === p, v = $("video", e); e.classList.toggle("on", on); $(".painel-b", e).setAttribute("aria-expanded", on); on && noAr ? roda(v) : v.pause(); }); let noAr = false;
  paineis.forEach(p => { $(".painel-b", p).onclick = () => abrir(p); p.onpointerenter = e => { if (e.pointerType === "mouse") abrir(p); }; $("video", p).onclick = () => p.classList.contains("on") ? $("[data-yt]", p).click() : abrir(p); });
  new IntersectionObserver(e => { noAr = e[0].isIntersecting; paineis.forEach(p => noAr && p.classList.contains("on") ? roda($("video", p)) : $("video", p).pause()); }, { threshold: .15 }).observe($("#sanfona"));
  const W = $("#dabliu"), links = $$("a[data-rede]", W);
  $$("[data-rede]", W).forEach(e => { const i = e.dataset.rede; for (const v of ["pointerenter", "focus"]) e.addEventListener(v, () => W.dataset.on = i); for (const v of ["pointerleave", "blur"]) e.addEventListener(v, () => delete W.dataset.on); if (e.tagName === "g") e.addEventListener("click", () => links[i].click()); });

  /* ---------- medidas ---------- */
  let vh = innerHeight, vw = innerWidth; const M = new Map();
  const S = { bio: $("#bio"), frase: $(".frase"), sets: $("#sets"), palcos: $("#palcos") };
  const secoes = $$("main > section"), jans = $$(".jan"), ondas = $$(".onda"), clarao = $(".clarao");
  const topo = $(".topo");
  const foto = $(".bio-f"); let base = 0, passo = 0;
  function medir() {
    vh = $(".frase .preso").offsetHeight; vw = raiz.clientWidth;
    [...secoes, ...jans, ...ondas, leva, release].forEach(e => { const tr = e.style.transform; e.style.transform = "none"; const r = e.getBoundingClientRect(); e.style.transform = tr; M.set(e, { t: r.top + scrollY, h: r.height }); });
    giros.forEach(g => g.h = g.e.clientHeight); giros[0].f.forEach(e => { e.style.fontSize = "100px"; e.style.fontSize = Math.min(100 * vw * .94 / e.firstChild.offsetWidth, giros[0].h * .74) + "px"; });
    const cs = getComputedStyle(trilho); base = (vw < 760 ? vw * .6 : vh * .27); passo = base + parseFloat(cs.columnGap);
    datas.forEach((d, i) => d.style.left = i * passo + "px"); regua.style.width = (datas.length - 1) * passo + "px"; ultimo = -1;
  }
  const prog = e => { const m = M.get(e); return lim((Y - m.t) / Math.max(1, m.h - vh)); }, vis = e => { const m = M.get(e); return Y + vh > m.t - 80 && Y < m.t + m.h + 80; };

  let tx = 0, ty = 0, mx = 0, my = 0, px = 0, py = 0, Y = scrollY, ultimo = -1;
  addEventListener("pointermove", e => { if (e.pointerType === "touch") return; tx = e.clientX / vw * 2 - 1; ty = e.clientY / vh * 2 - 1; px = e.clientX; py = e.clientY; }, { passive: true });
  

  function quadro(ms) {
    requestAnimationFrame(quadro); if (lenis) lenis.raf(ms); if (document.hidden) return;
    const novo = scrollY, vel = novo - Y; Y = novo; mx += (tx - mx) * .07; my += (ty - my) * .07;
    if (raiz.classList.contains("abrindo")) return;
    if (clarao && Y < vh) clarao.style.transform = `translate3d(${mx * 5}%,${my * 4}%,0) scale(${1 + Math.sin(ms / 2600) * .05})`;
    if (vis(S.frase)) {                                                           /* as tiras se encaixam, a frase se lê, e tudo se desmonta de novo */
      const m = M.get(S.frase), p = calmo ? .5 : lim((Y + vh * .7 - m.t) / (m.h - vh * .3)), a = 1 - sai(lim(p / .44)), b = suave(lim((p - .8) / .2));
      faixas.forEach((f, i) => f.style.transform = `translate3d(${((a * DESVIO[i] - b * DESVIO[(i + 3) % TIRAS]) * vw + mx * DESVIO[i] * 26).toFixed(1)}px,0,0)`);
    }
    if (vis(S.sets)) {
      const q = prog(S.sets) * (cartoes.length - 1), n = Math.round(q), fr = q - Math.floor(q), c = Math.floor(q) + suave(suave(fr));
      let x = 0, alvo = 0; cartoes.forEach((e, k) => { const v = suave(lim(1 - Math.abs(k - c))).toFixed(3); if (v !== e._k) { e.style.setProperty("--k", e._k = v); } const w = base * (1 + v * .12); if (k === Math.floor(c)) alvo = x + w / 2; e._c = x + w / 2; x += w + passo - base; });
      const k0 = Math.floor(c), g = c - k0; alvo = mix(cartoes[k0]._c, (cartoes[k0 + 1] || cartoes[k0])._c, g);
      const eixo = vw < 760 ? vw / 2 : vw * mix(.13, .87, c / (cartoes.length - 1));   /* a linha do tempo atravessa a tela, sem começar pela metade */
      trilho.style.transform = `translate3d(${eixo - alvo}px,0,0)`; regua.style.transform = `translate3d(${eixo - c * passo}px,0,0)`;
      if (n !== foco) { foco = n; cartoes.forEach((e, k) => e.classList.toggle("on", k === n)); datas.forEach((e, k) => e.classList.toggle("on", k === n)); $("#agora-nome").textContent = K.sets[n].titulo; $("#agora-foto").src = `assets/${K.sets[n].foto}`; }
    }
    if (vis(S.palcos)) {
      const q = prog(S.palcos) * (K.palcos.length - 1), k = Math.min(K.palcos.length - 2, Math.floor(q)), pos = k + suave(lim((q - k - .2) / .6));
      zooms.forEach((e, i) => { const d = i - pos, o = lim(1 - Math.abs(d) * 1.6); e.style.opacity = o; e.style.visibility = o ? "visible" : "hidden"; e.style.transform = calmo ? "translateX(-50%)" : `translate3d(calc(-50% + ${(d * -7).toFixed(2)}vw),0,0) scale(${(1.08 - d * .1).toFixed(3)})`; });
      giros.forEach((g, n) => g.f.forEach((e, i) => { const d = i - pos, on = Math.abs(d) < .98; e.style.visibility = on ? "visible" : "hidden"; if (!on) return; e.style.transform = calmo ? "" : `translateZ(${-g.h / 2}px) rotateX(${-d * 90}deg) translateZ(${g.h / 2}px)`; e.style.opacity = calmo ? +(Math.abs(d) < .5) : 1 - Math.abs(d) * .6; }));
    }
    if (vis(leva)) {                                                              /* as fotos se abrem e a palavra passa invertendo por cima */
      const m = M.get(leva), p = calmo ? .6 : lim((Y + vh * .55 - m.t) / (m.h - vh * .5)), a = sai(lim(p / .75)), c = vw < 760, D = c ? [[-27, -31, 38], [27, -25, 42], [0, -3, 44], [-26, 21, 38], [27, 23, 37]] : [[-37, -7, 25], [-17, 19, 21], [3, -8, 29], [23, 17, 21], [38, -10, 23]];
      levas.forEach((e, i) => { const [x, y, w] = D[i]; e.style.width = w + "vw"; e.style.transform = `translate(-50%,-50%) translate3d(${mix((i - 2) * 1.6, x, a)}vw,${mix((i - 2) * 1.2, y, a) + (p - .5) * (i % 2 ? -10 : 8)}vh,0) rotate(${(1 - a) * (i - 2) * 5}deg)`; });
      levaT.style.transform = `translate(-50%,-50%) translate3d(${mix(34, -14, p)}vw,0,0)`;
    }
    if (Y !== ultimo) {
      if (Math.abs(Y - ultimo) > 2 && ultimo >= 0) topo.classList.toggle("some", Y > ultimo && Y > vh * .5);
      
      const sob = secoes.find(e => { const m = M.get(e); return Y + 34 < m.t + m.h; }); topo.classList.toggle("rolou", Y > vh); topo.classList.toggle("preto", !!sob && (sob.classList.contains("claro") || sob.classList.contains("tinta")) && !(sob === S.bio && vw < 760 && Y + 34 < M.get(sob).t + foto.offsetHeight)); topo.classList.toggle("sobre", sob === S.bio && vw >= 760);
      const r = M.get(release), n = calmo ? 1e4 : Math.ceil(lim((Y + vh * .86 - r.t) / (vw < 760 ? 1 : Math.min(r.h, vh * .5))) * palavras.length); palavras.forEach((w, k) => w.classList.toggle("on", k < n));
      if (!calmo) {
        jans.forEach(e => { if (!vis(e)) return; const m = M.get(e), p = lim((Y + vh - m.t) / (m.h + vh)); e.firstElementChild.style.transform = `scale(1.14) translate3d(0,${(p - .5) * 7}%,0)`; if (e.dataset.par) e.style.transform = `translate3d(0,${(p - .5) * vh * 2 * e.dataset.par}px,0)`; });
        ondas.forEach(e => { if (!vis(e)) return; const m = M.get(e), p = (Y + vh * .98 - m.t) / (vh * .5); e._l.forEach((s, k) => { const v = sai(lim(p * 1.7 - k / e._l.length * .8)); if (v === s._v) return; s._v = v; s.style.opacity = v; s.style.transform = `translateY(${(1 - v) * .5}em) rotate(${(1 - v) * 9}deg)`; s.style.filter = v < 1 ? `blur(${((1 - v) * .12).toFixed(3)}em)` : ""; }); });
      }
      ultimo = Y;
    }
  }
  addEventListener("resize", medir); new ResizeObserver(medir).observe($("main")); medir(); document.fonts.ready.then(medir); requestAnimationFrame(quadro);
  if (lenis && raiz.classList.contains("abrindo")) lenis.stop();
  Promise.all([window.ABERTURA, Promise.race([$(".hero-foto").decode().catch(() => {}), new Promise(r => setTimeout(r, 3500))])]).then(() => { if (lenis) lenis.start(); raiz.classList.add("pronto"); setTimeout(async () => { for (const i of document.images) { if (!i.src) continue; i.loading = "eager"; await i.decode().catch(() => {}); } }, 1000); });
})();
