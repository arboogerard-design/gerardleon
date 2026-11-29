// app.js · Landing V3 de Gerard León · calco del reel DgSvGphgqiP: 12 agentes con cursor montan cada sección al entrar en pantalla.
// Qué hace: carga con anillo de agentes y contador; cielo de estrellas; cursores que vagan y, al entrar una sección, cogen sus bloques
// (.b) de uno en uno: vuelan a la esquina, abren la caja de selección con etiqueta «Agente · acción» y medidas, y el bloque aparece.
// Barra: Parar/Seguir, 1x/2x, Tour (recorre las secciones), Volver a montar. Sin JS o con movimiento reducido: todo visible y quieto.
const H = document.documentElement;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = matchMedia('(max-width: 820px)').matches;
const AG = [
  ['Claude', '#6B4CFF'], ['Constructor', '#16A34A'], ['Maqueta', '#2563EB'], ['Copy', '#E0245E'], ['Paleta', '#64748B'], ['Tipos', '#2E9E5B'],
  ['Revisor', '#E11D48'], ['Motion', '#3A7BD5'], ['Docs', '#65A30D'], ['Índice', '#4F46E5'], ['QA', '#7C3AED'], ['Lector', '#1FA39A']];
const ACC = { Claude: 'trazando', Constructor: 'colocando', Maqueta: 'maquetando', Copy: 'escribiendo', Paleta: 'pintando', Tipos: 'componiendo',
  Revisor: 'revisando', Motion: 'animando', Docs: 'escribiendo', 'Índice': 'colocando', QA: 'comprobando', Lector: 'leyendo' };
const curva = t => 1 - Math.pow(1 - t, 3);
let vel = 1, parado = false;

/* ---------- Estrellas (un dibujo, fijo) ---------- */
function estrellas() {
  const c = document.getElementById('estrellas'); if (!c) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const n = Math.round(w * h / 9000);
  for (let i = 0; i < n; i++) {
    const a = r() * .55 + .1, rad = r() < .9 ? .7 : 1.3;
    x.fillStyle = `rgba(${170 + r() * 60 | 0},${190 + r() * 50 | 0},255,${a})`;
    x.beginPath(); x.arc(r() * w, r() * h, rad, 0, 6.283); x.fill();
  }
}
estrellas(); addEventListener('resize', () => { clearTimeout(estrellas.t); estrellas.t = setTimeout(estrellas, 200); });

/* ---------- Carga ---------- */
const chips = document.querySelector('.carga-chips'), anillo = document.querySelector('.anillo');
AG.forEach(([n, c], i) => {
  const li = document.createElement('li'); li.style.color = c; li.innerHTML = `<i></i><span style="color:var(--tx)">${n}</span>`; chips.appendChild(li);
  const d = document.createElement('i'); const a = i / 12 * Math.PI * 2;
  d.style.cssText = `color:${c};left:${75 + Math.cos(a) * 62 - 5.5}px;top:${75 + Math.sin(a) * 62 - 5.5}px`; anillo.appendChild(d);
});
function carga() {
  return new Promise(fin => {
    const pct = document.getElementById('pct'), pag = document.getElementById('pct-ag'), barra = document.getElementById('barra');
    const lis = [...chips.children]; const dur = reducido ? 0 : 800; const t0 = performance.now();
    let listo = document.readyState === 'complete';
    addEventListener('load', () => { listo = true; }, { once: true });
    (function paso(t) {
      let p = dur ? Math.min(1, (t - t0) / dur) : 1;
      if (!listo && !document.fonts) p = Math.min(p, .83);
      const v = Math.round(curva(p) * 100); pct.textContent = v; barra.style.transform = `scaleX(${v / 100})`;
      const k = Math.round(v / 100 * 12); pag.textContent = String(k).padStart(2, '0'); lis.forEach((l, i) => l.classList.toggle('on', i < k));
      anillo.style.transform = `rotate(${(t - t0) * .06}deg)`;
      if (p < 1) requestAnimationFrame(paso); else setTimeout(() => { H.classList.add('cargado'); fin(); }, reducido ? 0 : 260);
    })(t0);
  });
}

/* ---------- Cursores ---------- */
const capaCur = document.querySelector('.cursores'), capaSel = document.querySelector('.cajas-sel');
const FLECHA = '<svg class="cur-ico" viewBox="0 0 16 20"><path d="M1 1v15.5l4.2-3.9 2.7 6.2 2.6-1.1-2.7-6.1H14z"/></svg>';
const cursores = AG.slice(0, movil ? 8 : 12).map(([n, c]) => {
  const el = document.createElement('div'); el.className = 'cur'; el.style.setProperty('--c', c);
  el.innerHTML = FLECHA + `<span class="cur-tag">${n}</span>`; capaCur.appendChild(el);
  const o = { n, c, el, x: Math.random() * innerWidth, y: Math.random() * innerHeight, tx: 0, ty: 0, libre: true, prox: 0, t0: 0, fx: 0, fy: 0, dur: 1 };
  o.tx = o.x; o.ty = o.y; return o;
});
function ir(o, x, y, dur) { o.fx = o.x; o.fy = o.y; o.tx = x; o.ty = y; o.t0 = performance.now(); o.dur = dur / vel; }
function vagar(o, ahora) {
  if (!o.libre || ahora < o.prox) return;
  // nunca vagan por encima del titular «Gerard León» (en móvil lo tapaban)
  const m = 30, n = document.querySelector('.nombre').getBoundingClientRect(), pad = movil ? 40 : 24;
  let x, y, k = 0;
  do { x = m + Math.random() * (innerWidth - 2 * m); y = 70 + Math.random() * (innerHeight - 150); k++; }
  while (k < 20 && x > n.left - pad - 120 && x < n.right + pad && y > n.top - pad - 30 && y < n.bottom + pad);
  ir(o, x, y, 1600 + Math.random() * 1800);
  o.prox = ahora + (2200 + Math.random() * 2600) / vel;
}
function bucle(ahora) {
  for (const o of cursores) {
    if (!parado) vagar(o, ahora);
    const p = Math.min(1, (ahora - o.t0) / o.dur), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    o.x = o.fx + (o.tx - o.fx) * e; o.y = o.fy + (o.ty - o.fy) * e;
    o.el.style.transform = `translate3d(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px,0)`;
  }
  requestAnimationFrame(bucle);
}

/* ---------- Montaje de bloques ---------- */
const cola = []; const espera = ms => new Promise(r => setTimeout(r, ms / vel));
function sel(b, o) {
  const r = b.getBoundingClientRect(), y = r.top + scrollY, x = r.left + scrollX;
  const s = document.createElement('div'); s.className = 'sel';
  // la caja nunca sale del ancho de la pantalla (si sale, el móvil ensancha la vista y se descoloca todo)
  const vw = document.documentElement.clientWidth, l = Math.max(2, x - 6), wd = Math.max(0, Math.min(vw - 2, x + r.width + 6) - l);
  s.style.cssText = `left:${l}px;top:${y - 6}px;width:${wd}px;height:${r.height + 12}px`;
  if (r.left >= vw - 4) s.style.display = 'none';
  s.innerHTML = `<span class="sel-tag">${o.n} · ${ACC[o.n] || 'colocando'}</span><span class="sel-med">${Math.round(r.width)} × ${Math.round(r.height)}</span>`;
  capaSel.appendChild(s); return { s, r };
}
async function montar(b, o) {
  o.libre = false;
  const k = b.closest('#inicio') ? .45 : 1;
  const r0 = b.getBoundingClientRect();
  const cx = Math.max(8, Math.min(innerWidth - 120, r0.left)), cy = Math.max(60, Math.min(innerHeight - 90, r0.top));
  ir(o, cx, cy, 650 * k); await espera(620 * k);
  let s, r;
  if (b._sel) { s = b._sel; r = b.getBoundingClientRect(); b._sel = null; s.querySelector('.sel-tag').textContent = `${o.n} · ${ACC[o.n] || 'colocando'}`; }
  else { ({ s, r } = sel(b, o)); requestAnimationFrame(() => s.classList.add('abre')); }
  ir(o, Math.max(8, Math.min(innerWidth - 120, r.right)), Math.max(60, Math.min(innerHeight - 90, r.bottom)), 560);
  await espera(300 * k);
  b.classList.add('hecho'); contar(b);
  if (b.querySelector('video')) reproducir(b.querySelector('video'));
  await espera(380);
  o.libre = true; o.prox = 0;
  setTimeout(() => { s.classList.add('va'); setTimeout(() => s.remove(), 900); }, (1800 + Math.random() * 1600) / vel);
}
function repartir() {
  if (parado) return;
  while (cola.length) {
    const libres = cursores.filter(o => o.libre); if (!libres.length) return;
    const b = cola.shift(); if (b.classList.contains('hecho')) continue;
    const pref = libres.find(o => o.n === b.dataset.ag) || libres[Math.floor(Math.random() * libres.length)];
    montar(b, pref).then(repartir);
  }
}
// Sección ya montada por tiempo: los agentes pasan igual con sus cajas («revisando»), sin ocultar nada.
async function repasar(sec) {
  const bs = [...sec.querySelectorAll('.b')].slice(0, 6);
  for (const b of bs) {
    const o = cursores.find(c => c.libre); if (!o) break;
    o.libre = false; const r0 = b.getBoundingClientRect();
    ir(o, Math.max(8, Math.min(innerWidth - 120, r0.left)), Math.max(60, Math.min(innerHeight - 90, r0.top)), 600);
    setTimeout(() => { const { s } = sel(b, o); s.querySelector('.sel-tag').textContent = `${o.n} · revisando`; requestAnimationFrame(() => s.classList.add('abre'));
      setTimeout(() => { s.classList.add('va'); setTimeout(() => s.remove(), 900); o.libre = true; o.prox = 0; }, 1500 / vel); }, 560 / vel);
    await espera(140);
  }
}
function todoHecho(raiz = document) {
  raiz.querySelectorAll('.b:not(.hecho)').forEach(b => { b.classList.add('hecho'); contar(b); });
  cola.length = 0;
}
function contar(b) {
  b.querySelectorAll('[data-cuenta]').forEach(el => {
    const fin = +el.dataset.cuenta; if (reducido || parado) { el.textContent = fin; return; }
    const t0 = performance.now(), d = 1100 / vel;
    (function f(t) { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(curva(p) * fin); if (p < 1) requestAnimationFrame(f); })(t0);
  });
}
function guias(sec) {
  if (movil) return;
  const r = sec.getBoundingClientRect(); const caja = sec.querySelector('.caja').getBoundingClientRect();
  [caja.left - 1, caja.right].forEach(x => {
    const g = document.createElement('i'); g.className = 'guia';
    g.style.cssText = `left:${x + scrollX}px;top:${r.top + scrollY}px;height:${r.height}px`;
    capaSel.appendChild(g); requestAnimationFrame(() => g.classList.add('ve'));
    setTimeout(() => { g.classList.remove('ve'); setTimeout(() => g.remove(), 700); }, 2600 / vel);
  });
}
const vistas = new WeakSet();
const io = new IntersectionObserver(es => {
  for (const e of es) {
    if (!e.isIntersecting || vistas.has(e.target)) continue;
    vistas.add(e.target);
    if (parado) { todoHecho(e.target); continue; }
    guias(e.target);
    const pend = [...e.target.querySelectorAll('.b:not(.hecho)')];
    if (pend.length) { cola.push(...pend); repartir(); }
    else repasar(e.target);
  }
}, { threshold: .18, rootMargin: '0px 0px -8% 0px' });

/* ---------- Vídeos de trabajos: solo se reproducen a la vista ---------- */
function reproducir(v) { v.preload = 'auto'; v.muted = true; const p = v.play(); if (p) p.catch(() => {}); }
const ioV = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target; if (e.isIntersecting && (!H.classList.contains('monta') || v.closest('.b').classList.contains('hecho'))) reproducir(v); else if (!e.isIntersecting) v.pause();
}), { threshold: .3 });
document.querySelectorAll('.trabajo video').forEach(v => { if (!reducido) ioV.observe(v); });

/* ---------- Carrusel de trabajos ---------- */
const pista = document.querySelector('.pista'), prog = document.getElementById('prog-pista');
function progreso() { const m = pista.scrollWidth - pista.clientWidth; const f = m > 2 ? pista.scrollLeft / m : 1; prog.style.transform = `scaleX(${.33 + f * .67})`; }
pista.addEventListener('scroll', progreso, { passive: true }); progreso();
document.querySelectorAll('.flecha').forEach(b => b.addEventListener('click', () => {
  const card = pista.querySelector('.trabajo'); pista.scrollBy({ left: (+b.dataset.dir) * (card.offsetWidth + 22), behavior: reducido ? 'auto' : 'smooth' });
}));

/* ---------- Menú activo ---------- */
const enlaces = [...document.querySelectorAll('.menu a')];
const ioM = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) enlaces.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main .sec').forEach(s => ioM.observe(s));

/* ---------- Pantalla completa ---------- */
const pc = document.querySelector('.pcompleta');
if (!document.fullscreenEnabled) pc.hidden = true;
pc.addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : H.requestFullscreen().catch(() => {}));

/* ---------- Barra de abajo ---------- */
const bParar = document.getElementById('b-parar'), bVel = document.getElementById('b-vel'), bTour = document.getElementById('b-tour'), bOtra = document.getElementById('b-otra');
bParar.addEventListener('click', () => {
  parado = !parado; bParar.textContent = parado ? 'Seguir' : 'Parar'; bParar.setAttribute('aria-pressed', parado);
  capaCur.style.opacity = parado ? '0' : '1';
  if (parado) todoHecho(); else repartir();
});
bVel.addEventListener('click', () => { vel = vel === 1 ? 2 : 1; bVel.textContent = vel + 'x'; H.style.setProperty('--vel', vel); });
let tourT = 0;
function pararTour() { clearInterval(tourT); tourT = 0; bTour.setAttribute('aria-pressed', 'false'); }
bTour.addEventListener('click', () => {
  if (tourT) return pararTour();
  bTour.setAttribute('aria-pressed', 'true');
  const secs = [...document.querySelectorAll('main .sec')];
  let i = secs.findIndex(s => s.getBoundingClientRect().bottom > innerHeight * .5);
  const sig = () => { i = (i + 1) % secs.length; secs[i].scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' }); };
  sig(); tourT = setInterval(sig, 4200 / vel);
});
['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, ev => { if (tourT && !(t === 'keydown' && ev.target === bTour)) pararTour(); }, { passive: true }));
bOtra.addEventListener('click', () => {
  if (parado || reducido) return;
  const sec = [...document.querySelectorAll('main .sec')].find(s => { const r = s.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; }) || document.querySelector('main .sec');
  sec.querySelectorAll('.b').forEach(b => { b.classList.remove('hecho'); });
  guias(sec); cola.unshift(...sec.querySelectorAll('.b')); repartir();
});

/* ---------- Arranque ---------- */
if (!H.classList.contains('monta')) {
  H.classList.add('cargado'); capaCur.remove();
  document.querySelectorAll('[data-cuenta]').forEach(el => el.textContent = el.dataset.cuenta);
} else {
  requestAnimationFrame(bucle);
  // Calco de la pareja 02 del reel: primero las cajas vacías del inicio (y el titular ya pintado), luego los agentes las llenan.
  const ini = document.getElementById('inicio');
  carga().then(async () => {
    vistas.add(ini); guias(ini);
    const bs = [...ini.querySelectorAll('.b:not(.hecho)')];
    bs.forEach((b, i) => { const ag = AG[(i * 5 + 3) % 12][0]; const { s } = sel(b, { n: ag }); s.querySelector('.sel-tag').textContent = `${ag} · colocando`; b._sel = s;
      setTimeout(() => s.classList.add('abre'), i * 90); });
    await espera(900);
    cola.push(...bs); repartir();
    document.querySelectorAll('main .sec').forEach(s => io.observe(s));
    setTimeout(() => document.querySelectorAll('main .sec').forEach(s => {
      if (vistas.has(s)) return;
      s.querySelectorAll('.b:not(.hecho)').forEach(b => { b.classList.add('hecho', 'ya'); contar(b); });
    }), Math.max(0, 4000 - performance.now()));
  });
}
