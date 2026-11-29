// demo.js · Landing V6 (29-nov) · Gerard León · demo de WhatsApp en vivo dentro de la web.
// Petición: «una demo de WhatsApp en vivo dentro de la web: un móvil 3D con un chat de ejemplo de una peluquería o una clínica;
// el visitante escribe y el agente contesta solo» (Gerard: «ok»).
// Qué hace: el visitante escribe (campo libre) o toca un mensaje rápido; su burbuja sale con un tick, dos ticks y dos ticks azules (leído);
// la cabecera pasa a «escribiendo…» de 0,8 a 1,5 s y el negocio contesta desde un GUION LOCAL (palabras clave + respuesta por defecto).
// 0 API, 0 red, 0 coste. Negocio, precios, dirección y «Laura» son de EJEMPLO (rotulados en la página). Sin precios de Clipeya.
// Además: cuenta en «Tu panel» citas, preguntas y avisos a Laura; inclina el móvil con el ratón (no con movimiento reducido).
// V6b: el iPhone del contacto (.flota) usa el mismo pintor en modo automático, en bucle (GUION_AUTO).
// Entra: #wa-chat, #wa-form, #wa-campo, .rapido[data-msg], #pn-*. Sale: burbujas en #wa-chat (role=log, aria-live=polite).
// Prueba: node --check demo.js ; en el navegador, window.__demo.responder('cuanto cuesta un corte') devuelve el texto con «precio de ejemplo»;
// con 'xyz' devuelve la respuesta por defecto. probar.py lo usa en el puerto 8794.

// ---------- pintor común: burbujas, ticks y avisos con la interfaz de WhatsApp oscuro ----------
const TICK = '<svg class="wa-tick" viewBox="0 0 18 11" aria-hidden="true"><path class="t1" d="M1.2 5.9 4.4 9.1 11.2 1.6"/><path class="t2" d="M7.3 8.8 7.9 9.3 15 1.6"/></svg>';
const horaYa = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
function pintor(chat, negocio, reducido) {
  let ultimo = 'in';
  const bajar = () => chat.scrollTo({ top: chat.scrollHeight, behavior: reducido ? 'auto' : 'smooth' });
  function burbuja(lado, texto) {
    const m = document.createElement('div');
    m.className = `wa-m wa-${lado}${lado !== ultimo ? ' wa-cola' : ''}${reducido ? '' : ' wa-nueva'}`;
    ultimo = lado;
    const p = document.createElement('p');
    const quien = document.createElement('span'); quien.className = 'sr'; quien.textContent = lado === 'out' ? 'Tú: ' : `${negocio}: `;
    const meta = document.createElement('span'); meta.className = 'wa-meta'; meta.setAttribute('aria-hidden', 'true');
    meta.innerHTML = `<time>${horaYa()}</time>${lado === 'out' ? TICK : ''}`;
    p.append(quien, document.createTextNode(texto), meta);
    m.append(p);
    if (lado === 'out') m.dataset.ok = '1';
    chat.append(m); bajar();
    return m;
  }
  function sistema(texto) {
    const s = document.createElement('p'); s.className = `wa-sis${reducido ? '' : ' wa-nueva'}`;
    const i = document.createElement('span'); i.textContent = texto; s.append(i); chat.append(s); bajar();
  }
  function vaciar() { chat.querySelectorAll('.wa-m, .wa-sis:not(:first-child)').forEach((x) => x.remove()); ultimo = 'in'; chat.scrollTop = 0; }
  return { burbuja, sistema, vaciar };
}

// ---------- V6 · contacto: el iPhone flotando con la conversación que se escribe sola en bucle (EJEMPLO) ----------
// Mismo componente (marcado, estilos y pintor) en modo automático. Con movimiento reducido: la conversación entera y quieta.
// Solo corre mientras se ve (IntersectionObserver); fuera de pantalla se para.
const GUION_AUTO = [
  ['out', 'Hola, ¿tenéis hora el sábado por la mañana?'],
  ['in', 'Hola. El sábado tengo libre a las 10:30 y a las 12:00. ¿Cuál te guardo?'],
  ['out', 'La de las 10:30'],
  ['in', 'Hecho. Te guardo el sábado a las 10:30.'],
  ['in', 'Te mando un recordatorio el viernes. Si no puedes venir, me escribes y la cambio.'],
  ['out', 'Genial, gracias'],
];
function iniciarAuto() {
  const fig = document.querySelector('.flota'); if (!fig) return;
  const chatA = fig.querySelector('.wa-chat'), subA = fig.querySelector('.wa-sub'), falso = fig.querySelector('.wa-falso');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pin = pintor(chatA, 'Peluquería Alba', reducido);
  if (reducido) { for (const [lado, txt] of GUION_AUTO) { const m = pin.burbuja(lado, txt); if (lado === 'out') m.dataset.ok = '3'; } return; }
  let visible = false, despertar = null;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && despertar) { despertar(); despertar = null; } }, { threshold: 0.15 }).observe(fig);
  const dormir = (ms) => new Promise((r) => setTimeout(r, ms)).then(() => (visible ? null : new Promise((r) => { despertar = r; })));
  const teclear = async (txt) => { // el cliente escribe en la barra, letra a letra, y envía
    falso.classList.add('escribe');
    for (let k = 1; k <= txt.length; k += 2) { falso.textContent = txt.slice(0, k); await dormir(38); }
    falso.textContent = 'Mensaje'; falso.classList.remove('escribe');
  };
  (async () => {
    for (;;) {
      await dormir(900);
      let ultimoMio = null;
      for (const [lado, txt] of GUION_AUTO) {
        if (lado === 'out') {
          await teclear(txt); ultimoMio = pin.burbuja('out', txt);
          await dormir(260); ultimoMio.dataset.ok = '2';
        } else {
          if (ultimoMio) { await dormir(420); ultimoMio.dataset.ok = '3'; }
          subA.textContent = 'escribiendo…'; await dormir(Math.min(1500, Math.max(800, 600 + txt.length * 8)));
          subA.textContent = 'en línea'; pin.burbuja('in', txt);
        }
        await dormir(lado === 'out' ? 300 : 1100);
      }
      if (ultimoMio) { await dormir(500); ultimoMio.dataset.ok = '3'; }
      await dormir(3800); pin.vaciar();
    }
  })();
}

const chat = document.getElementById('wa-chat');
if (chat) iniciar();
iniciarAuto();

function iniciar() {
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const form = document.getElementById('wa-form');
  const campo = document.getElementById('wa-campo');
  const sub = document.getElementById('wa-sub');
  const movil3d = document.getElementById('movil3d');
  const panel = { cita: document.getElementById('pn-citas'), preg: document.getElementById('pn-preg'), aviso: document.getElementById('pn-avisos') };
  const NEGOCIO = 'Peluquería Alba';
  const HUECOS = ['10:30', '13:00', '17:45'];
  let esperandoHueco = false;
  let cola = Promise.resolve();

  const ahora = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const norma = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:()"]/g, ' ').replace(/\s+/g, ' ').trim();
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const azar = (a, b) => a + Math.random() * (b - a);
  // «escribiendo…» realista: de 0,8 a 1,5 s según lo largo de la respuesta
  const tecleo = (txt) => Math.round(Math.min(1500, Math.max(800, 650 + txt.length * 6 + azar(-80, 120))));

  // Hora real en la barra de estado y en el saludo
  const reloj = () => { const t = ahora(); document.querySelectorAll('.wa-estado span:first-child').forEach((e) => { e.textContent = t; }); return t; };
  const t0 = reloj();
  chat.querySelectorAll('.wa-meta time').forEach((x) => { x.textContent = t0; });
  setInterval(reloj, 30000);

  // ---------- guion local ----------
  function hueco(n) {
    if (/10 ?(30|h ?30|y media)|diez y media|primera|la de las 10|a las 10/.test(n)) return HUECOS[0];
    if (/\b13\b|13 ?00|una del mediodia|a la una|segunda|mediodia/.test(n)) return HUECOS[1];
    if (/17 ?45|seis menos cuarto|tercera|ultima|tarde/.test(n)) return HUECOS[2];
    return null;
  }
  function responder(texto) {
    const n = norma(texto);
    if (esperandoHueco) {
      const h = hueco(n);
      if (h) { esperandoHueco = false; return { tipo: 'cita', r: [`Hecho. Te guardo mañana a las ${h}.`, 'Te mando un recordatorio el día antes. Si no puedes venir, me escribes y la cambio.'] }; }
    }
    if (/persona|humano|alguien de verdad|encargad|laura|hablar con|llamar|llamad|telefono|responsable/.test(n)) {
      esperandoHueco = false;
      return { tipo: 'aviso', r: ['Claro. Aviso a Laura ahora mismo.', 'Ya tiene tu mensaje. Te escribe ella en cuanto acabe con la clienta que está atendiendo.'], sis: 'Aviso enviado a Laura (ejemplo)' };
    }
    if (/cancel|anul|cambiar (la |mi )?cita|mover (la |mi )?cita|no puedo ir/.test(n)) {
      return { tipo: 'preg', r: ['Sin problema. ¿A nombre de quién está la cita? Te la cambio ahora.'] };
    }
    if (/cuest|cuant|precio|tarifa|cobr|€|euro|cuanto vale|corte|tinte|mechas|barba|peinad|color/.test(n)) {
      return { tipo: 'preg', r: ['Precios de ejemplo: corte, 18 €. Corte y peinado, 25 €. Tinte, desde 35 €.', '¿Te busco hora?'] };
    }
    if (/horario|abris|abrir|abren|abierto|cierr|domingo|lunes/.test(n)) {
      return { tipo: 'preg', r: ['Abrimos de martes a sábado, de 9:30 a 20:00. Domingo y lunes, cerrado.', 'Este chat contesta siempre, también ahora.'] };
    }
    if (/hora|cita|reserv|hueco|libre|disponib|turno|manana|pasado|sabado|viernes|jueves|miercoles|martes|hoy|si porfa|si por favor|^si$|venga/.test(n)) {
      esperandoHueco = true;
      const pre = /\bhoy\b/.test(n) ? 'Hoy ya está completo. ' : '';
      return { tipo: 'preg', r: [`${pre}Mañana tengo libre a las ${HUECOS[0]}, a las ${HUECOS[1]} y a las ${HUECOS[2]}. ¿Cuál te guardo?`] };
    }
    if (/donde|direcc|ubicac|estais|llegar|calle|sitio|aparcar|mapa/.test(n)) {
      return { tipo: 'preg', r: ['Estamos en la calle Mayor, 12, al lado de la farmacia (dirección de ejemplo).', 'Abrimos de martes a sábado, de 9:30 a 20:00.'] };
    }
    if (/^(hola|buenas|buenos dias|buenas tardes|hey|ey|holi)\b/.test(n) && n.split(' ').length <= 4) {
      return { tipo: null, r: ['¡Hola! ¿Te busco hora, te digo precios o dónde estamos?'] };
    }
    if (/gracias|perfecto|genial|vale|^ok|de acuerdo|guay|estupendo/.test(n)) {
      return { tipo: null, r: ['A ti. Aquí estoy para lo que necesites.'] };
    }
    return { tipo: 'preg', r: ['Te leo. Puedo buscarte hora, decirte precios o dónde estamos.', 'Si prefieres, aviso a Laura y te escribe ella.'] };
  }

  // ---------- pintar ----------
  const pin = pintor(chat, NEGOCIO, reducido); const burbuja = pin.burbuja, sistema = pin.sistema;
  function contar(tipo) {
    const el = panel[tipo]; if (!el) return;
    el.textContent = String(+el.textContent + 1);
    el.classList.add('sube'); setTimeout(() => el.classList.remove('sube'), 1200);
  }

  // ---------- conversación (en cola: si escribes dos seguidos, contesta a los dos en orden) ----------
  function enviar(texto) {
    texto = texto.trim().slice(0, 160);
    if (!texto) return;
    const mio = burbuja('out', texto);
    cola = cola.then(async () => {
      await espera(260); mio.dataset.ok = '2';
      await espera(azar(300, 520)); mio.dataset.ok = '3';
      const res = responder(texto);
      for (const frase of res.r) {
        sub.textContent = 'escribiendo…';
        await espera(tecleo(frase));
        sub.textContent = 'en línea';
        burbuja('in', frase);
        await espera(220);
      }
      if (res.sis) { await espera(500); sistema(res.sis); }
      if (res.tipo) contar(res.tipo);
    });
  }

  form.addEventListener('submit', (ev) => { ev.preventDefault(); const t = campo.value; campo.value = ''; enviar(t); });
  document.querySelectorAll('.rapido').forEach((b) => b.addEventListener('click', () => enviar(b.dataset.msg)));

  // ---------- inclinación con el ratón (solo puntero fino y sin movimiento reducido) ----------
  if (movil3d && !reducido && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const escena = movil3d.closest('.demo-escena') || movil3d;
    let raf = 0, px = 0, py = 0;
    escena.addEventListener('pointermove', (ev) => {
      const r = movil3d.getBoundingClientRect();
      px = Math.max(-1, Math.min(1, (ev.clientX - (r.left + r.width / 2)) / (r.width * 1.5)));
      py = Math.max(-1, Math.min(1, (ev.clientY - (r.top + r.height / 2)) / (r.height * 1.2)));
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; movil3d.style.setProperty('--iy', `${(px * 7).toFixed(2)}deg`); movil3d.style.setProperty('--ix', `${(-py * 5).toFixed(2)}deg`); });
    });
    escena.addEventListener('pointerleave', () => { movil3d.style.setProperty('--iy', '0deg'); movil3d.style.setProperty('--ix', '0deg'); });
  }

  window.__demo = { responder: (t) => { const g = esperandoHueco; const r = responder(t); esperandoHueco = g; return r.r.join(' '); }, enviar };
}
