// app.js · Landing V5 3D (sobre la V4) (marca Burdeos Oro) de Gerard León · calco del reel DgSvGphgqiP: 12 agentes con cursor montan cada sección al entrar en pantalla.
// Qué hace: carga con anillo de agentes y contador; fondo burdeos con luz; cursores que vagan y, al entrar una sección, cogen sus bloques
// (.b) de uno en uno: vuelan a la esquina, abren la caja de selección con etiqueta «Agente · acción» y medidas, y el bloque aparece.
// Barra: Parar/Seguir, 1x/2x, Tour (recorre las secciones), Volver a montar. Sin JS: todo visible y quieto.
// V4: el montaje con los 12 punteros se ve SIEMPRE, también con movimiento reducido (Gerard tiene las animaciones de Windows apagadas
// y no veía nada). Con movimiento reducido solo se quitan el parallax de la luz y los movimientos grandes de fondo y de scroll.
// V5 (29-nov): fuera carrusel, regalos y enlaces a proyectos; 3D con three.js local (galeria.js) y túnel con los pasos.
const H = document.documentElement;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = matchMedia('(max-width: 820px)').matches;
const AG = [
  // 12 tonos de la familia burdeos, rosa y oro (sin azules); todos con texto crema a contraste ≥ 4,5:1
  ['Dirección', '#B42F60'], ['Constructor', '#8E2A4F'], ['Maqueta', '#7E5C1C'], ['Copy', '#A23C62'], ['Paleta', '#6E2D45'], ['Tipos', '#8A5A2B'],
  ['Revisor', '#A8303F'], ['Motion', '#7B3A5E'], ['Docs', '#86552A'], ['Índice', '#5C1530'], ['Pruebas', '#A83A62'], ['Lector', '#80502A']];
const ACC = { 'Dirección': 'trazando', Constructor: 'colocando', Maqueta: 'maquetando', Copy: 'escribiendo', Paleta: 'pintando', Tipos: 'componiendo',
  Revisor: 'revisando', Motion: 'animando', Docs: 'escribiendo', 'Índice': 'colocando', Pruebas: 'comprobando', Lector: 'leyendo' };
const curva = t => 1 - Math.pow(1 - t, 3);
let vel = 1, parado = false;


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
    const lis = [...chips.children]; const dur = 800; const t0 = performance.now();
    let listo = document.readyState === 'complete';
    addEventListener('load', () => { listo = true; }, { once: true });
    (function paso(t) {
      let p = dur ? Math.min(1, (t - t0) / dur) : 1;
      if (!listo && !document.fonts) p = Math.min(p, .83);
      const v = Math.round(curva(p) * 100); pct.textContent = v; barra.style.transform = `scaleX(${v / 100})`;
      const k = Math.round(v / 100 * 12); pag.textContent = String(k).padStart(2, '0'); lis.forEach((l, i) => l.classList.toggle('on', i < k));
      anillo.style.transform = `rotate(${(t - t0) * .06}deg)`;
      if (p < 1) requestAnimationFrame(paso); else setTimeout(() => { H.classList.add('cargado'); fin(); }, 260);
    })(t0);
  });
}

/* ---------- Cursores (V5 vuelta 2) ----------
   Gerard 29-nov: «demasiados punteros construyendo, se vuelve todo loco… que sea un poquito más suave todo, más perfecto».
   - 12 agentes en línea, pero montan como mucho 4 a la vez (3 en móvil) y se turnan (el que más rato lleva descansando).
   - Nunca encima de un título, un texto, un botón, su foto ni una pantalla: zona prohibida con el rectángulo de cada uno;
     el puntero se pone en el sitio libre más cercano y su etiqueta va hacia el margen.
   - Al acabar cada bloque, su caja se apaga y el puntero se retira a los bordes. Movimientos de 0,9-1,2 s con curva suave. */
const capaCur = document.querySelector('.cursores'), capaSel = document.querySelector('.cajas-sel');
const FLECHA = '<svg class="cur-ico" viewBox="0 0 16 20"><path d="M1 1v15.5l4.2-3.9 2.7 6.2 2.6-1.1-2.7-6.1H14z"/></svg>';
const MAX_A_LA_VEZ = movil ? 3 : 4;
const cursores = AG.map(([n, c], i) => {
  const el = document.createElement('div'); el.className = 'cur'; el.style.setProperty('--c', c);
  el.innerHTML = FLECHA + `<span class="cur-tag">${n}</span>`; capaCur.appendChild(el);
  const x = i % 2 ? innerWidth - 24 : 8, y = 90 + (i * 61) % Math.max(120, innerHeight - 200);
  return { n, c, el, x, y, tx: x, ty: y, fx: x, fy: y, t0: 0, dur: 1, libre: true, usado: i, prox: 0, tagW: 0, lado: 'der', tag: true };
});
const suaveIO = p => -(Math.cos(Math.PI * p) - 1) / 2;
function ir(o, x, y, dur) { o.fx = o.x; o.fy = o.y; o.tx = x; o.ty = y; o.t0 = performance.now(); o.dur = dur / vel; }
const PROHIBIDO = '.hf-lienzo,h1,h2,h3,p,li,.pie,.btn,.cab,.cab-cta,.con-wa,.lnk,.obra-pantalla,.retrato img,.barra,.paso,.movil-3d,.demo-rapidos,.demo-panel,.flota';
// V6: un puntero tampoco se posa encima de otro (antes 8 se amontonaban en el borde derecho del contacto, con las etiquetas pisándose)
function conOtros(o, z) { return z.concat(cursores.filter(c => c !== o && c.tx != null).map(c => { const b = huella(c, c.tx, c.ty, c.lado, c.tag); return [b[0] - 6, b[1] - 6, b[2] + 6, b[3] + 6]; })); }
function zonas(sin) {
  const z = [];
  for (const e of document.querySelectorAll(PROHIBIDO)) {
    if (e === sin) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight) continue;
    z.push([r.left - 8, r.top - 8, r.right + 8, r.bottom + 8]);
  }
  return z;
}
function huella(o, x, y, lado, tag) {
  const w = tag ? (o.tagW || (o.tagW = o.el.querySelector('.cur-tag').offsetWidth || 90)) : 0;
  return lado === 'izq' ? [x - w - 6, y - 2, x + 16, y + 36] : [x - 2, y - 2, x + 18 + w, y + (tag ? 36 : 22)];
}
const choca = (b, z) => z.some(r => b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]);
// el sitio libre más cercano a (px, py): anillos de 22 px hacia fuera; primero con etiqueta, si no cabe, solo la flecha
function sitio(o, px, py, z, radio = 360) {
  const W = document.documentElement.clientWidth, Hh = innerHeight;
  for (const tag of [true, false]) for (let rad = 0; rad <= radio; rad += 22) {
    const n = rad ? Math.max(8, Math.round(rad / 9)) : 1;
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, x = px + Math.cos(a) * rad, y = py + Math.sin(a) * rad;
      for (const lado of x > W / 2 ? ['izq', 'der'] : ['der', 'izq']) {
        const b = huella(o, x, y, lado, tag);
        if (b[0] < 4 || b[2] > W - 4 || b[1] < 64 || b[3] > Hh - 72) continue;
        if (!choca(b, z)) return { x, y, lado, tag };
      }
    }
  }
  return null;
}
function pon(o, s) { o.el.classList.remove('fuera'); o.lado = s.lado; o.tag = s.tag; o.el.classList.toggle('izq', s.lado === 'izq'); o.el.classList.toggle('calla', !s.tag); }
// a descansar: a un margen (izquierdo o derecho, el que tenga más sitio) y sin tapar nada
function retirar(o, z = zonas()) {
  const W = document.documentElement.clientWidth, caja = document.querySelector('.caja').getBoundingClientRect();
  const izq = (o.usado + o.n.length) % 2 === 0, mx = izq ? Math.max(8, caja.left / 2 - 50) : Math.min(W - 24, caja.right + (W - caja.right) / 2 - 20);
  const py = 90 + Math.random() * Math.max(40, innerHeight - 220);
  const s = sitio(o, mx, py, conOtros(o, z), 260) || sitio(o, izq ? W - mx : mx, py, conOtros(o, z), 360);
  o.prox = performance.now() + 5000 + Math.random() * 4000;
  if (!s) { o.el.classList.add('fuera'); return; }  // sin sitio libre: se desvanece en vez de amontonarse
  pon(o, s); ir(o, s.x, s.y, 1200);
}
function bucle(ahora) {
  for (const o of cursores) {
    // descansando: se mece un poco en su sitio (si sigue libre)
    if (o.libre && !parado && ahora > o.prox) {
      const s = sitio(o, o.x + (Math.random() - .5) * 50, o.y + (Math.random() - .5) * 50, conOtros(o, zonas()), 44);
      if (s) { pon(o, s); ir(o, s.x, s.y, 2400); }
      o.prox = ahora + 5000 + Math.random() * 4000;
    }
    const p = Math.min(1, (ahora - o.t0) / o.dur), e = suaveIO(p);
    o.x = o.fx + (o.tx - o.fx) * e; o.y = o.fy + (o.ty - o.fy) * e;
    o.el.style.transform = `translate3d(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px,0)`;
  }
  requestAnimationFrame(bucle);
}
// al hacer scroll, el texto pasa por debajo de los punteros quietos: los que queden encima se apartan
let tScroll = 0;
addEventListener('scroll', () => { clearTimeout(tScroll); tScroll = setTimeout(() => {
  const z = zonas(); for (const o of cursores) if (o.libre && choca(huella(o, o.tx, o.ty, o.lado, o.tag), z)) retirar(o, z);
}, 140); }, { passive: true });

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
async function montar(b, o, soloRevisa = false) {
  o.libre = false; o.usado = performance.now();
  const r0 = b.getBoundingClientRect(), z = zonas();
  const s0 = sitio(o, r0.left - 10, r0.top - 6, z, 320) || { x: Math.max(6, r0.left - 24), y: Math.max(66, r0.top - 28), lado: 'izq', tag: false };
  pon(o, s0); ir(o, s0.x, s0.y, 1100); await espera(1000);
  let s;
  if (b._sel) { s = b._sel; b._sel = null; s.querySelector('.sel-tag').textContent = `${o.n} · ${ACC[o.n] || 'colocando'}`; }
  else { ({ s } = sel(b, o)); if (soloRevisa) s.querySelector('.sel-tag').textContent = `${o.n} · revisando`; requestAnimationFrame(() => s.classList.add('abre')); }
  await espera(650);
  if (!soloRevisa) { b.classList.add('hecho'); contar(b); }
  await espera(900);
  s.classList.add('va'); setTimeout(() => s.remove(), 900);   // la caja se apaga al acabar el bloque: no se queda nada en pantalla
  retirar(o); await espera(300);
  o.libre = true;
}
function repartir() {
  if (parado) return;
  while (cola.length) {
    if (cursores.filter(o => !o.libre).length >= MAX_A_LA_VEZ) return;
    const libres = cursores.filter(o => o.libre); if (!libres.length) return;
    const t = cola.shift(), b = t.b || t, revisa = !!t.b;
    if (!revisa && b.classList.contains('hecho')) continue;
    libres.sort((a, c) => a.usado - c.usado);   // se turnan
    const o = libres.slice(0, 5).find(x => x.n === b.dataset.ag) || libres[0];
    montar(b, o, revisa).then(repartir);
  }
}
// Sección ya montada por tiempo: dos agentes pasan a revisar el título y el primer texto, sin ocultar nada.
function repasar(sec) { [...sec.querySelectorAll('.b')].slice(0, 2).forEach(b => cola.push({ b })); repartir(); }
function todoHecho(raiz = document) {
  raiz.querySelectorAll('.b:not(.hecho)').forEach(b => { b.classList.add('hecho'); contar(b); });
  cola.length = 0;
}
function contar(b) {
  b.querySelectorAll('[data-cuenta]').forEach(el => {
    const fin = +el.dataset.cuenta; if (parado) { el.textContent = fin; return; }
    const t0 = performance.now(), d = 1100 / vel;
    (function f(t) { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(curva(p) * fin); if (p < 1) requestAnimationFrame(f); })(t0);
  });
}
function guias(sec) {
  if (movil) return;
  const r = sec.getBoundingClientRect(); const caja = sec.querySelector('.caja').getBoundingClientRect();
  [caja.left - 1, caja.right].forEach(x => {
    const g = document.createElement('i'); g.className = 'guia';
    g.style.cssText = `left:${x + scrollX}px;top:${r.top + scrollY}px;height:${Math.min(r.height, innerHeight * 1.2)}px`;
    capaSel.appendChild(g); requestAnimationFrame(() => g.classList.add('ve'));
    setTimeout(() => { g.classList.remove('ve'); setTimeout(() => g.remove(), 900); }, 2400 / vel);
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
    // Revisor 29-nov: bajando rápido, un titular tardaba 5 s en salir (cola de toda la página). Lo que se ve va primero y nunca espera más de 1,3 s.
    if (pend.length) {
      cola.unshift(...pend); repartir();
      const sec = e.target; setTimeout(() => sec.querySelectorAll('.b:not(.hecho)').forEach(b => { b.classList.add('hecho'); contar(b); }), 1300);
    }
    else repasar(e.target);
  }
}, { threshold: .18, rootMargin: '0px 0px -8% 0px' });

/* ---------- 3D (V5): galería circular con cámara por scroll y túnel, calco de Clipeya v4 ----------
   Sin 3D (movimiento reducido, móvil flojo, ahorro de datos, sin WebGL o < 20 fps): imágenes fijas. El montaje de punteros va SIEMPRE. */
const q3d = new URLSearchParams(location.search).get('3d');
const flojo = matchMedia('(pointer: coarse)').matches && ((navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4);
const ahorro = !!(navigator.connection && navigator.connection.saveData);
// Gerard 29-nov: el 3D va SIEMPRE (también con animaciones de Windows apagadas o equipo flojo); solo ?3d=0 o sin WebGL lo quitan.
const usar3D = q3d !== '0';
H.classList.add(usar3D ? 'con3d' : 'sin3d');
function arrancar3D() {
  if (!usar3D) return;
  import('./galeria.js?v=26').then(m => m.iniciar()).catch(() => { H.classList.remove('con3d'); H.classList.add('sin3d'); });
}

/* ---------- Túnel: los 3 pasos se encienden con el scroll ---------- */
const tunel = document.getElementById('como'), pasos = [...tunel.querySelectorAll('.paso')];
let pendPasos = false;
function pasosScroll() {
  pendPasos = false;
  const r = tunel.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .35 - r.top) / Math.max(1, r.height - innerHeight * .6)));
  const k = Math.floor(p * pasos.length * .999);
  pasos.forEach((li, i) => li.classList.toggle('on', i <= k));
}
addEventListener('scroll', () => { if (!pendPasos) { pendPasos = true; requestAnimationFrame(pasosScroll); } }, { passive: true });
pasosScroll();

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
  if (parado) return;
  const sec = [...document.querySelectorAll('main .sec')].find(s => { const r = s.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; }) || document.querySelector('main .sec');
  sec.querySelectorAll('.b').forEach(b => { b.classList.remove('hecho'); });
  guias(sec); cola.unshift(...sec.querySelectorAll('.b')); repartir();
});

/* ---------- Luz: la luz del retrato y de las tarjetas sigue al ratón (solo escritorio y sin movimiento reducido) ---------- */
if (!reducido && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const ret = document.querySelector('.retrato');
  let rx = 0, ry = 0, pend = false;
  addEventListener('pointermove', ev => {
    rx = ev.clientX / innerWidth - .5; ry = ev.clientY / innerHeight - .5;
    if (pend) return; pend = true;
    requestAnimationFrame(() => { pend = false; if (ret) { ret.style.setProperty('--px', (rx * 14).toFixed(1) + 'px'); ret.style.setProperty('--py', (ry * 10).toFixed(1) + 'px'); } });
  }, { passive: true });
}
document.querySelectorAll('.con-wa').forEach(c => c.addEventListener('pointermove', ev => {
  const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); c.style.setProperty('--my', (ev.clientY - r.top) + 'px');
}, { passive: true }));

/* V6: la barra fija lleva fondo con desenfoque en cuanto hay scroll (los enlaces se leían mal encima del contenido) */
const marcaScroll = () => H.classList.toggle('con-scroll', scrollY > 24);
addEventListener('scroll', marcaScroll, { passive: true }); marcaScroll();

/* ---------- Arranque ---------- */
if (!H.classList.contains('monta')) {
  H.classList.add('cargado'); capaCur.remove(); arrancar3D();
  document.querySelectorAll('[data-cuenta]').forEach(el => el.textContent = el.dataset.cuenta);
} else {
  requestAnimationFrame(bucle);
  // Calco de la pareja 02 del reel: primero las cajas vacías del inicio (y el titular ya pintado), luego los agentes las llenan.
  const ini = document.getElementById('inicio');
  carga().then(async () => {
    // V6 (LCP): la foto del inicio (el elemento LCP) se revela nada más acabar la carga, sin esperar a su puntero,
    // y el 3D arranca dos fotogramas después para no competir con ese primer pintado.
    const ret = ini.querySelector('.retrato.b');
    if (ret) { ret.classList.add('hecho'); contar(ret); }
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(arrancar3D, 60)));
    cursores.forEach(o => retirar(o));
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

/* Bugs 29-nov: la barra de agentes solo en el inicio (tapaba botones y textos al bajar, sobre todo en el móvil). */
{
  const ini = document.getElementById('inicio');
  const ver = () => { const r = ini ? ini.getBoundingClientRect() : { bottom: 0 }; H.classList.toggle('barra-fuera', r.bottom < innerHeight * 0.55); };
  addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver); ver();
}

/* Bugs 29-nov (2): una etiqueta de agente nunca se queda encima de un título o texto.
   Cada 0,4 s: si la etiqueta pisa texto, se calla (se ve solo la flecha); si el agente está descansando, además se aparta. */
setInterval(() => {
  if (document.hidden) return;
  const z = zonas();
  for (const o of cursores) {
    if (o.el.classList.contains('fuera')) continue;
    const pisa = choca(huella(o, o.x, o.y, o.lado, true), z);
    if (pisa) { o.el.classList.add('calla'); if (o.libre && performance.now() - o.t0 > o.dur) retirar(o, z); }
    else if (o.tag) o.el.classList.remove('calla');
  }
}, 400);

/* V9 (6-dic) · Inicio con capucha, FIJO mientras se baja (pin + scrub con GSAP ScrollTrigger).
   Gerard 6-dic: «cuando baje se quite la capucha y luego haga el scroll. Tanto en PC como en móvil».
   El primer tramo de scroll no mueve la página: mueve la escena. 0-14 %: el neón se apaga con glitch y entra el vídeo;
   14-86 %: el gesto de quitarse la capucha va fotograma a fotograma con el dedo o la rueda; 18-92 %: la cámara se acerca
   y deja la cara centrada y grande; 92-100 %: la cara se queda quieta. Solo entonces sigue la página. Al subir, al revés.
   Movimiento reducido: sin fijar ni vídeo; al bajar, fundido simple de la capucha a la cara. */
{
  const ini = document.getElementById('inicio');
  const hf = ini && ini.querySelector('.hero-foto');
  const G = window.gsap, ST = window.ScrollTrigger;
  if (hf && G && ST) {
    G.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    const txt = ini.querySelector('.inicio-in');
    const lienzo = { d: hf.querySelector('.hf-d'), m: hf.querySelector('.hf-m') };
    const vid = { d: lienzo.d.querySelector('.hf-v'), m: lienzo.m.querySelector('.hf-v') };
    const lim = (v, a, b) => Math.min(b, Math.max(a, v));
    const set = (k, v) => hf.style.setProperty(k, v);
    const estado = { g: 0, f: 0, modo: 'd' };

    // Revisor 6-dic: «parpadeo al arrastrar» (mientras el vídeo busca, readyState baja y entraba el fundido de fotos).
    // Ahora el vídeo NO se ve: cada fotograma ya decodificado se pinta en un lienzo (canvas) y el lienzo conserva
    // siempre el último. El vídeo solo se usa para decodificar; nunca se vuelve atrás al fundido de fotos.
    const cuadro = {};
    for (const m of ['d', 'm']) {
      const v = vid[m]; if (!v) continue;
      const c = document.createElement('canvas'); c.className = 'hf-c'; c.setAttribute('aria-hidden', 'true');
      v.after(c);
      cuadro[m] = { v, c, x: c.getContext('2d'), pintado: false, buscando: false, pide: -1, hecho: -1 };
    }
    const dibuja = (q) => {
      const { v, c, x } = q;
      if (!v.videoWidth) return;
      if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
      try { x.drawImage(v, 0, 0, c.width, c.height); q.pintado = true; } catch (e) {}
    };
    // una búsqueda cada vez: al terminar (seeked) se pinta y, si el scroll ya pide otro fotograma, se va a por él
    const busca = (q) => {
      if (q.buscando || q.pide === q.hecho || !q.v.duration) return;
      q.buscando = true; q.hecho = q.pide;
      try { q.v.currentTime = q.pide; } catch (e) { q.buscando = false; }
    };
    for (const q of Object.values(cuadro)) {
      q.v.addEventListener('seeked', () => {
        q.buscando = false;
        dibuja(q); busca(q);
      });
      q.v.addEventListener('loadeddata', () => { dibuja(q); q.hecho = -1; pinta(); }, { once: true });
    }

    // el vídeo entero en memoria (blob): así cada salto de fotograma es inmediato (todos sus fotogramas son clave)
    const cargaV = (m) => {
      const v = vid[m];
      if (!v || v.dataset.pide) return;
      v.dataset.pide = '1';
      fetch(v.dataset.src).then(r => r.blob()).then(bl => { v.src = URL.createObjectURL(bl); v.preload = 'auto'; v.load(); })
        .catch(() => { v.src = v.dataset.src; v.preload = 'auto'; });
    };

    const pinta = () => {
      const { g, f } = estado;
      const q = cuadro[estado.modo];
      // 1 · neón: parpadeo con glitch mientras se apaga (solo mientras el scroll está en ese tramo)
      const enGlitch = g > 0.001 && g < 0.999;
      H.classList.toggle('hf-glitch', enGlitch);
      set('--hf-m', (enGlitch ? (Math.random() < 0.35 ? 0.12 : 1 - g) : 1 - g).toFixed(3));
      set('--hf-gx', enGlitch ? ((Math.random() - 0.5) * 16).toFixed(1) + 'px' : '0px');
      set('--hf-h', enGlitch ? (Math.random() * 40 - 20).toFixed(0) + 'deg' : '0deg');
      if (q && q.v.duration) {
        // 2 · el gesto: fotograma a fotograma (24 fps) con el scroll
        q.pide = Math.round(f * (q.v.duration - 0.05) * 24) / 24;
        busca(q);
      }
      if (q && q.pintado) {
        set('--hf-v', lim(g * 1.6 - 0.45, 0, 1).toFixed(3));
        set('--hf-b', '0');
      } else {
        // el vídeo aún no ha llegado (solo antes de la primera imagen): fundido de la foto con capucha a la foto con cara
        set('--hf-v', '0');
        set('--hf-b', lim(f * 1.4, 0, 1).toFixed(3));
      }
    };

    // encuadre final: la cabeza (centro aprox. del pelo a la barbilla, medido en el último fotograma) centrada y grande
    const encuadre = (m) => {
      const el = lienzo[m], W = el.offsetWidth, Hh = el.offsetHeight, vw = hf.clientWidth, vh = hf.clientHeight;
      const cab = m === 'd' ? { x: 0.72, y: 0.27, s: 1.3, ty: 0.47 } : { x: 0.52, y: 0.27, s: 1.4, ty: 0.42 };
      const x0 = el.offsetLeft + cab.x * W, y0 = el.offsetTop + cab.y * Hh;
      return { x: vw * 0.5 - x0, y: vh * cab.ty - y0, s: cab.s, origen: `${cab.x * 100}% ${cab.y * 100}%` };
    };

    const montaje = (m, largo) => {
      estado.modo = m;
      const el = lienzo[m];
      const tl = G.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: ini, start: 'top top', end: () => '+=' + Math.round(ini.offsetHeight * largo),
          pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
          onRefresh: pinta,
          onLeave: () => H.classList.remove('hf-glitch'), onLeaveBack: () => H.classList.remove('hf-glitch')
        }
      });
      H.classList.add('hf-entrada');
      G.set(el, { transformOrigin: encuadre(m).origen });
      // bordes del lienzo: al acercarse, los fundidos pasan a ser suaves en los cuatro lados y detrás queda negro
      const fin = m === 'd'
        ? { '--hvy': '0%', '--hf-ml1': '0%', '--hf-ml2': '14%', '--hf-mr': '14%', '--hf-mt': '10%', '--hf-mb1': '80%' }
        : { '--hvy': '0%', '--hvs': 1, '--hf-mt': '10%', '--hf-mb1': '82%', '--hf-mb2': '100%' };
      tl.to(estado, { g: 1, duration: 0.14, onUpdate: pinta }, 0)
        .to(estado, { f: 1, duration: 0.72, onUpdate: pinta }, 0.14)
        .to(txt, { autoAlpha: 0, y: m === 'd' ? -40 : -28, duration: 0.22, ease: 'power1.in' }, 0.06)
        .to(el, { x: () => encuadre(m).x, y: () => encuadre(m).y, scale: () => encuadre(m).s, duration: 0.74, ease: 'power2.inOut' }, 0.18)
        .to(hf, { ...fin, duration: 0.74, ease: 'power2.inOut' }, 0.18)
        // Revisor 6-dic: detrás de la cara no se ve nada de la sección siguiente (3D, miniaturas, arco): fondo negro pronto
        .to(hf, { '--hf-fondo': 1, duration: 0.2, ease: 'power1.out' }, 0.04)
        .to({}, { duration: 0.06 }, 0.92); // la cara se queda quieta un momento
      // Revisor 6-dic (vueltas 4 y 5): sin hueco y sin un instante de solo fondo entre la cara y «Te escriben».
      // La sección siguiente se coloca debajo del final del tramo fijo (margin-top: -100svh, clase .tras-inicio): sube con el scroll
      // mientras la cara sigue fija, y los dos fundidos van ENCADENADOS dentro del tramo: «Te escriben» entra (0,94-1,14)
      // mientras la cara se va (0,98-1,18). Al soltarse la página, «Te escriben» ya está entero y con su titular bajo la cabecera.
      const sig = ini.parentElement.classList.contains('pin-spacer') ? ini.parentElement.nextElementSibling : ini.nextElementSibling;
      if (sig) {
        sig.classList.add('tras-inicio');
        tl.fromTo(sig, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'power1.inOut' }, 0.94);
      }
      tl.to(hf, { autoAlpha: 0, duration: 0.2, ease: 'power1.inOut' }, 0.98)
        .to(el, { scale: () => encuadre(m).s * 0.97, duration: 0.2, ease: 'power1.inOut' }, 0.98);
      // el vídeo (2,3 MB) se pide después de la carga, para no competir con la foto del inicio (LCP del móvil)
      if (document.readyState === 'complete') cargaV(m); else addEventListener('load', () => cargaV(m), { once: true });
      // Punteros, etiquetas y barra (vuelta 5): ocultos mientras dura el tramo fijo y mientras el titular de «Te escriben»
      // esté cortado por la cabecera. Vuelven (con su fundido de CSS) solo con la página ya suelta y el titular entero debajo
      // de la cabecera, o cuando el titular ya ha salido por arriba.
      const h2 = sig && sig.querySelector('h2'), cab = document.querySelector('.cab');
      let pendPunt = false;
      const punteros = () => {
        pendPunt = false;
        const st = tl.scrollTrigger; if (!st) return;
        let ocultar = scrollY < st.end - 1;
        if (!ocultar && h2) {
          const r = h2.getBoundingClientRect(), techo = cab ? cab.getBoundingClientRect().bottom : 0;
          ocultar = r.top < techo + 8 && r.bottom > 0;
        }
        H.classList.toggle('hf-entrada', ocultar);
      };
      const alScroll = () => { if (!pendPunt) { pendPunt = true; requestAnimationFrame(punteros); } };
      addEventListener('scroll', alScroll, { passive: true });
      ST.addEventListener('refresh', punteros);
      return () => { removeEventListener('scroll', alScroll); ST.removeEventListener('refresh', punteros); H.classList.remove('hf-glitch', 'hf-entrada'); if (sig) sig.classList.remove('tras-inicio'); estado.g = 0; estado.f = 0; };
    };

    const mm = G.matchMedia();
    mm.add({ pc: '(min-width: 821px)', movil: '(max-width: 820px)', reducido: '(prefers-reduced-motion: reduce)' }, (c) => {
      const { pc, reducido: red } = c.conditions;
      const m = pc ? 'd' : 'm';
      if (red) {
        // fundido simple, sin fijar ni vídeo
        estado.modo = m; set('--hf-v', '0');
        ST.create({ trigger: ini, start: 'top top', end: 'bottom top',
          onUpdate: (s) => { H.classList.toggle('hf-cara', s.progress > 0.08); H.classList.toggle('hf-entrada', s.progress < 0.9); } });
        H.classList.add('hf-entrada');
        return () => H.classList.remove('hf-cara', 'hf-entrada');
      }
      return montaje(m, pc ? 1.92 : 1.71); // +18 % de recorrido para los fundidos encadenados de salida
    });

    // tras la carga (fuentes, 3D) se recalculan posiciones una vez
    addEventListener('load', () => ST.refresh(), { once: true });
  } else if (hf) {
    // sin GSAP (no ha cargado): la foto con capucha queda quieta y la página baja normal
    hf.style.setProperty('--hf-m', '1');
  }
}

/* V11 (7-dic) · «más tralla»: secciones FIJAS con scroll fuera de la entrada (la entrada V9 no se toca).
   - #ensena: la frase se enciende palabra a palabra (tipo cinético, referente Mat Voyce) y luego entran las 4 cosas.
   - #prueba: el número sube hasta 1.296 (dato medido) y los reels pasan de lado (ritmo de Minh Pham).
   - #clipeya: cinta de tipo gigante que corre con el scroll.
   Solo opacidad y transform. Con movimiento reducido o sin GSAP todo queda quieto y visible. */
{
  const G = window.gsap, ST = window.ScrollTrigger;
  const frase = document.querySelector('[data-cinetica]');
  // partir la frase en palabras sin perder el resaltado
  const partir = (el) => {
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
          const s = document.createElement('span'); s.className = 'pal'; s.textContent = t; f.appendChild(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) partir(n);
    });
  };
  const miles = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (G && ST && !reducido) {
    if (frase) frase.setAttribute('aria-label', frase.textContent.trim());
    if (frase) partir(frase);
    const mm = G.matchMedia();
    mm.add({ pc: '(min-width: 821px)', movil: '(max-width: 820px)' }, (c) => {
      const pc = c.conditions.pc;
      // QUÉ ENSEÑO
      const ens = document.getElementById('ensena');
      if (ens && frase) {
        const pals = frase.querySelectorAll('.pal');
        const items = ens.querySelectorAll('.ens-lista li, .ens-cta');
        const tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
          trigger: ens, start: 'top top', end: pc ? '+=130%' : '+=110%', pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true } });
        tl.fromTo(pals, { opacity: 0.12, yPercent: 18 }, { opacity: 1, yPercent: 0, stagger: 0.06, duration: 0.3 })
          .fromTo(items, { opacity: 0, y: 28 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.3, ease: 'power2.out' }, '-=0.05')
          .to({}, { duration: 0.25 });
      }
      // PRUEBA REAL
      const pr = document.getElementById('prueba');
      const cuenta = pr && pr.querySelector('.pr-cuenta');
      const pista = pr && pr.querySelector('.pr-pista');
      const reels = pr && pr.querySelector('.pr-reels');
      if (pr && cuenta && pista && reels) {
        const hasta = +cuenta.dataset.hasta || 0;
        const n = { v: 0 };
        const despl = () => -Math.max(0, reels.scrollWidth - pista.clientWidth);
        const tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
          trigger: pr, start: 'top top', end: pc ? '+=150%' : '+=140%', pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true } });
        tl.fromTo(n, { v: 0 }, { v: hasta, duration: 0.45, ease: 'power1.out', onUpdate: () => { cuenta.textContent = miles(n.v); } }, 0)
          .fromTo(pr.querySelectorAll('.pr-que, .pr-fuente'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.2 }, 0.2)
          .fromTo(reels, { x: () => (pc ? 160 : 40) }, { x: () => (pc ? 0 : Math.min(0, despl())), duration: pc ? 0.5 : 0.8, ease: pc ? 'power2.out' : 'none' }, 0.1)
          .fromTo(reels.children, { opacity: 0.25 }, { opacity: 1, stagger: 0.07, duration: 0.25 }, 0.1)
          .to({}, { duration: 0.15 });
        return () => { cuenta.textContent = miles(hasta); };
      }
    });
    // CINTA DE CLIPEYA (sin fijar)
    const cinta = document.querySelector('.cl-cinta-in');
    if (cinta) G.fromTo(cinta, { xPercent: 0 }, { xPercent: -50, ease: 'none',
      scrollTrigger: { trigger: '#clipeya', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    addEventListener('load', () => ST.refresh(), { once: true });
  }
}
