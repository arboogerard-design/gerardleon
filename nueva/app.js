/* app.js · une el scroll con la cámara, las losas y los textos */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a || 0, x)), mz = (a, b, t) => a + (b - a) * t;
  const su = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const sale = (x) => 1 - Math.pow(1 - cl(x), 4), entra = (x) => cl(x) * cl(x) * cl(x);
  const movil = matchMedia('(max-aspect-ratio: 1/1)').matches, fuerza = quieto ? .45 : 1;
  const mem = navigator.deviceMemory || 8, nuc = navigator.hardwareConcurrency || 4;
  const cine = window.Cine ? Cine($('#cine'), { movil, escala: +(new URLSearchParams(location.search).get('e') || 0) || (movil ? .8 : (mem < 6 || nuc < 6 ? .72 : .9)), alCaer: () => document.documentElement.classList.remove('vivo') }) : null;
  const K = (k) => movil ? k + 'v' : k;
  // fuga: hacia dónde avanza la cámara · foco: qué parte de la foto manda al recortar
  const E = {
    A: { k: K('A'), fuga: movil ? [.62, .60] : [.62, .36], foco: movil ? [.60, .5] : [.60, .5] },
    B: { k: K('B'), fuga: movil ? [.50, .50] : [.31, .34], foco: movil ? [.48, .5] : [.52, .5] },
    C: { k: K('C'), fuga: [.50, .52], foco: [.5, .5] },
    D: { k: K('D'), fuga: movil ? [.5, .60] : [.5, .64], foco: [.5, .5] }
  };
  const e1 = $('#e1'), e2 = $('#e2'), e3 = $('#e3'), monto = $('#monto'), e4 = $('#e4'), fin = $('.fin');
  const losas = $$('.losa'), N = losas.length, titu = $('#t3'), remate = $('#t3b'), pesos = $$('.pesos li');
  e3.style.setProperty('--alto', String((movil ? 1.0 : 1.15) * N + 3.4));
  let VH = innerHeight, VW = innerWidth, pos = {};
  const mide = () => {
    VH = innerHeight; VW = innerWidth;
    const t = (el) => el.getBoundingClientRect().top + scrollY;
    pos = { e1: [t(e1), e1.offsetHeight], e2: [t(e2), e2.offsetHeight], e3: [t(e3), e3.offsetHeight], m: [t(monto), monto.offsetHeight], e4: [t(e4), e4.offsetHeight], fin: t(fin) };
    const w = losas[0].offsetWidth, cols = movil ? 2 : 3, fil = Math.ceil(N / cols), hue = movil ? 10 : 18;
    const ancho = Math.min(VW * (movil ? .94 : .80), 1240), cw = (ancho - hue * (cols - 1)) / cols, ch = cw * .69;
    pos.reja = losas.map((_, i) => { const c = i % cols, f = Math.floor(i / cols); return { x: (c - (cols - 1) / 2) * (cw + hue), y: (f - (fil - 1) / 2) * (ch + hue) + VH * (movil ? .06 : .11), s: cw / w }; });
    if (cine) cine.mide();
  };
  // progreso de una sección fija: 0 cuando se pega arriba, 1 cuando se suelta
  const pr = (y, p) => cl((y - p[0]) / Math.max(1, p[1] - VH));
  let ys = scrollY, sac = 0, caidas = 0, T0 = performance.now(), ojo = [0, 0], ojoS = [0, 0], punt = null, lx = .3, ly = .3, activa = -1, prim = 0;
  const brinca = () => { if (!quieto) sac = 1; };
  const cae = (n) => { if (n === caidas) return; pesos.forEach((l, i) => l.classList.toggle('cae', i < n)); if (n > caidas && n < 5) setTimeout(brinca, 470); caidas = n; };
  function pintaLosas(p) {
    // p: 0..1 en la sección. Primero el título, luego cada losa y al final la fachada entera
    const total = N + 2.6, q = p * total - 1.05;
    const ti = su(-.02, .14, p * total) * (1 - su(.60, .92, p * total));
    const fa = su(N - .15, N + .45, q);
    remate.style.opacity = fa * (1 - su(.965, 1, p)); remate.style.transform = `translateY(${((1 - fa) * 24).toFixed(1)}px)`;
    titu.style.opacity = ti * (1 - fa); titu.style.transform = `translateY(-50%) translateY(${(1 - ti) * 34 - su(.58, .95, p * total) * 60}px)`;
    let act = -1;
    losas.forEach((l, i) => {
      const x = q - i, r = pos.reja[i];
      if (x < -.42) { if (l.dataset.v !== '0') { l.style.opacity = 0; l.dataset.v = '0'; l.style.visibility = 'hidden'; } return; }
      if (l.dataset.v !== '1') { l.dataset.v = '1'; l.style.visibility = 'visible'; }
      const s = sale((x + .42) / .55), f = su(.62, 1.12, x), g = i % 2 ? 1 : -1;
      const tx = mz(0, r.x, f), ty = mz((1 - s) * VH * .92, r.y - VH * -.0, f) + (f > 0 && f < 1 ? -Math.sin(f * Math.PI) * VH * .10 : 0);
      const sc = mz(mz(.72, 1, s), r.s, f), rx = (1 - s) * 58 * fuerza, ry = (g * (1 - s) * 16 + (1 - f) * ojoS[0] * -5) * fuerza + Math.sin(f * Math.PI) * g * -14 * fuerza, rz = (1 - s) * g * 5 * fuerza + Math.sin(f * Math.PI) * g * 3 * fuerza;
      const z = f > 0 ? -f * 1 : 0;
      l.style.opacity = cl(s * 1.6);
      l.style.zIndex = f < .5 ? 20 : 5;
      l.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,${z}px) rotateX(${(rx + (1 - f) * ojoS[1] * 3 * fuerza).toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      l.lastElementChild.style.opacity = su(.55, .95, s) * (1 - su(.02, .28, f));
      if (x > -.25 && x < .95) act = i;
    });
    // la fachada acabada se apaga al salir
    const van = su(.965, 1, p); $('#e3 .fija').style.opacity = 1 - van;
    if (act !== activa) {
      activa = act;
      losas.forEach((l, i) => { const v = $('video', l); if (!v) return; v.dataset.on = i === act ? '1' : '0'; if (i === act) { if (!v.src) v.src = v.dataset.v; const h = v.play(); if (h) h.catch(() => {}); } else v.pause(); });
      const sig = losas[act + 1] && $('video', losas[act + 1]); if (sig && !sig.src) { sig.preload = 'auto'; sig.src = sig.dataset.v; }
    }
  }
  const foto = (e, o) => Object.assign({ av: 0, x: 0, y: 0, zoom: 1, luz: 1, niebla: .5 }, e, o);
  let lento = 0, cuenta = 0, tAnt = 0, viva = true, fija = 'A';
  function cuadro(ms) {
    if (!viva) return; requestAnimationFrame(cuadro); dibuja(ms);
  }
  function dibuja(ms) {
    const T = (ms - T0) / 1000, dt = Math.min(.05, (ms - tAnt) / 1000 || .016); tAnt = ms;
    const y = scrollY, d = y - ys; ys += Math.abs(d) < .4 ? d : d * (1 - Math.exp(-dt * 9));
    ojoS[0] += (ojo[0] - ojoS[0]) * (1 - Math.exp(-dt * 4)); ojoS[1] += (ojo[1] - ojoS[1]) * (1 - Math.exp(-dt * 4)); sac *= Math.exp(-dt * 6.5);
    const p1 = pr(ys, pos.e1), p2 = pr(ys, pos.e2), p3 = pr(ys, pos.e3), p4 = pr(ys, pos.e4);
    // escena 1: el texto se queda y la cámara se acerca a la cara
    const t1 = $('#e1 .txt'); const s1 = su(.45, .95, p1); t1.style.opacity = 1 - s1; t1.style.visibility = s1 > .99 ? 'hidden' : 'visible';
    if (!movil) t1.style.transform = `translateY(calc(-54% - ${(s1 * 70).toFixed(1)}px))`; else t1.style.transform = `translateY(${(-s1 * 50).toFixed(1)}px)`;
    cae(ys < pos.e2[0] - VH * .2 ? 0 : p2 < .15 ? 0 : p2 < .30 ? 1 : p2 < .45 ? 2 : p2 < .59 ? 3 : p2 < .73 ? 4 : 5);
    if (ys > pos.e3[0] - VH && ys < pos.e3[0] + pos.e3[1]) pintaLosas(p3); else if (activa !== -1) { activa = -1; $$('.losa video').forEach(v => v.pause()); }
    if (!cine || cine.muerto()) { const k = ys < pos.e2[0] - VH * .5 ? 'A' : ys < pos.e3[0] - VH * .5 ? 'B' : ys < pos.e4[0] - VH * .5 ? 'C' : 'D'; if (k !== fija) { fija = k; const im = $('#fondo'), sr = $('source', im.parentElement); if (sr) sr.remove(); im.src = `img/${K(k)}.webp`; } return; }
    // qué dos escenas se cruzan
    const cr = (en, an) => cl((ys - (en - VH * (an || .95))) / (VH * (an || .95)));
    const c12 = cr(pos.e2[0]), c23 = cr(pos.e3[0]), c34 = cr(pos.e4[0], 1.1);
    let a, b, mez, luz = 1, flujo = .85, alba = 0;
    const px = ojoS[0] * .018 * fuerza, py = ojoS[1] * .012 * fuerza, ent = quieto ? 1 : sale(T / 2.6);
    const vA = foto(E.A, { av: mz(-.10 * (1 - ent) + .02, .36, su(0, 1, cl(p1 * .8 + c12 * .35))) * (movil ? .85 : 1), x: px, y: py, zoom: 1.03, niebla: .75 });
    const vB = foto(E.B, { av: mz(.44, .02, sale(cl(c12 * .30 + p2 * .75))) * fuerza, x: px + Math.sin(T * .16) * .006, y: py, zoom: 1.03, niebla: .8, luz: .96 });
    const cp = cl(p3 * .82 + cl((ys - pos.m[0]) / (pos.m[1] || 1)) * .18);
    const vC = foto(E.C, { av: mz(.02, movil ? .16 : .26, cp) * fuerza, x: px + mz(-.05, .05, cp) * fuerza * (movil ? .55 : 1), y: py, zoom: 1.06, niebla: .6, luz: mz(1, .62, su(.05, .16, p3)) });
    const vD = foto(E.D, { av: mz(.02, .40, su(0, 1, p4)) * fuerza, x: px, y: py, zoom: 1.03, niebla: .45, luz: 1.04 });
    if (c12 < 1) { a = vA; b = vB; mez = su(.06, .98, c12); }
    else if (c23 < 1) { a = vB; b = vC; mez = su(.04, .98, c23); luz = .9; flujo = mz(.55, 1.5, c23); }
    else if (c34 < 1) { a = vC; b = vD; mez = su(.04, .98, c34); luz = .55; flujo = mz(1.45, .7, c34); }
    else { a = vD; b = vD; mez = 0; luz = .35; flujo = .5; alba = su(.12, .85, p4); }
    if (c12 >= 1 && c23 <= 0) { a = vB; mez = 0; flujo = .45; }
    // la luz sigue al puntero; si no hay, pasea sola
    const sx = .46 + Math.sin(T * .42) * .34, sy = .42 + Math.sin(T * .31 + 1.2) * .20;
    const ob = punt && ms - punt.t < 4200 ? [punt.x, punt.y] : (movil ? [.58 + Math.sin(T * .5) * .30, .62 + Math.sin(T * .37) * .14] : [sx + .12, sy]);
    lx += (ob[0] - lx) * (1 - Math.exp(-dt * 5)); ly += (ob[1] - ly) * (1 - Math.exp(-dt * 5));
    const oscuro = 1 - su(pos.fin - VH * .4, pos.fin + VH * .5, ys) * .62;
    cine.pinta({ a, b, mez, T, alba, sac, amb: ent * oscuro, luz: [lx, ly, luz * mz(1.7, 1, ent)], brasas: flujo * (quieto ? .8 : 1), baja: ys / VH * .22, ojo: ojoS });
    if (!prim && cine.listo(E.A.k)) { prim = 1; document.documentElement.classList.add('vivo'); }
    // si el equipo va justo, menos puntos; nunca menos escenas
    if (T > 3) { cuenta++; lento += dt; if (cuenta === 50) { if (lento / 50 > .030) cine.calidad(.82); cuenta = 0; lento = 0; } }
  }
  addEventListener('pointermove', (e) => {
    const x = e.clientX / VW, y = e.clientY / VH, ah = performance.now();
    if (punt && cine && !quieto) { const v = Math.hypot(x - punt.x, y - punt.y); if (v > .006 && Math.random() < .55) cine.chispa(x, y, (x - punt.x) / .016 * .12, (y - punt.y) / .016 * .12); }
    punt = { x, y, t: ah }; if (e.pointerType === 'mouse') ojo = [x * 2 - 1, y * 2 - 1];
  }, { passive: true });
  if (movil && window.DeviceOrientationEvent && !(DeviceOrientationEvent.requestPermission)) addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; ojo = [cl(e.gamma / 28, -1), cl((e.beta - 45) / 30, -1)]; }, { passive: true });
  const ob = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('si'); ob.unobserve(x.target); } }), { rootMargin: '0px 0px -12% 0px' });
  // lo que vive en una escena fija se enciende con la escena, no al pasar por el borde
  const obF = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { $$('.llega', x.target).forEach((n) => n.classList.add('si')); obF.unobserve(x.target); } }), { rootMargin: '0px 0px -45% 0px' });
  [e2, e4].forEach((e) => obF.observe(e));
  $$('.llega').forEach((n, i) => { n.style.transition = `opacity .8s ${n.parentElement.id === '' && n.matches('.par') ? .16 : 0}s,transform 1s cubic-bezier(.16,1,.3,1)`; if (!n.closest('.fija')) ob.observe(n); });
  const f = $('form'), er = $('.err');
  f.addEventListener('submit', (e) => {
    e.preventDefault(); const t = f.texto.value.trim();
    if (t.length < 8) { er.textContent = 'Escríbeme la tarea en una frase y te contesto con eso.'; f.texto.focus(); return; }
    er.textContent = ''; location.href = 'https://wa.me/' + f.dataset.wa + '?text=' + encodeURIComponent('Hola Gerard, esta es la tarea que más horas me come: ' + t);
  });
  $$('a[href="#cuenta"]').forEach((a) => a.addEventListener('click', () => setTimeout(() => f.texto.focus({ preventScroll: true }), 900)));
  addEventListener('resize', () => { const w = innerWidth; if (movil && w === VW) return; mide(); });
  addEventListener('load', mide); document.fonts && document.fonts.ready.then(mide);
  document.addEventListener('visibilitychange', () => { const v = !document.hidden; if (v && !viva) { viva = true; tAnt = performance.now(); requestAnimationFrame(cuadro); } else if (!v) viva = false; });
  mide();
  if (cine) { cine.carga(E.A.k).then(() => { mide(); cine.carga(E.B.k).then(() => cine.carga(E.C.k)).then(() => cine.carga(E.D.k)); }); }
  else document.documentElement.classList.add('singl');
  requestAnimationFrame(cuadro);
  window.__web = { mide, pos: () => pos, dibuja, para: () => { viva = false; T0 = performance.now(); } };
})();
