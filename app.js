// app.js · landing de marca V2 @gerardleon.ai
// Qué hace: 1) los vídeos de trabajo real se reproducen solo cuando se ven (silenciados; con «reducir movimiento» se quedan en su póster);
// 2) el formulario «Cuéntame tu caso» monta el mensaje y abre WhatsApp (wa.me) sin servidor; 3) muestra la barra de WhatsApp en móvil al pasar la portada (oculta en Regalos y en el cierre, para no tapar sus botones).
// Cómo se prueba: prueba/probar.py (formulario vacío = 3 errores; relleno = abre wa.me con el texto).
(() => {
  const WA = 'https://wa.me/34623581270?text=';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1 · vídeos
  const videos = document.querySelectorAll('.caso video');
  videos.forEach(v => { v.muted = true; });
  if (!quieto && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entradas => {
      for (const e of entradas) {
        const v = e.target;
        if (e.isIntersecting) { if (v.preload !== 'auto') v.preload = 'auto'; const p = v.play(); if (p) p.catch(() => {}); }
        else v.pause();
      }
    }, { threshold: 0.35 });
    videos.forEach(v => io.observe(v));
  }

  // 2 · formulario → WhatsApp
  const f = document.getElementById('form-caso');
  if (f) {
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      let primero = null;
      const valores = {};
      for (const nombre of ['nombre', 'negocio', 'horas']) {
        const campo = f.elements[nombre];
        const err = document.getElementById('e-' + nombre);
        const val = campo.value.trim();
        valores[nombre] = val;
        if (!val) { campo.setAttribute('aria-invalid', 'true'); err.textContent = err.dataset.msg; primero = primero || campo; }
        else { campo.removeAttribute('aria-invalid'); err.textContent = ''; }
      }
      if (primero) { primero.focus(); return; }
      const texto = `AGENTE · Soy ${valores.nombre}. Me dedico a ${valores.negocio}. Lo que más horas me quita: ${valores.horas}`;
      const url = WA + encodeURIComponent(texto);
      f.dataset.enviado = url;
      window.open(url, '_blank', 'noopener');
    });
    f.addEventListener('input', ev => {
      const c = ev.target;
      if (c.getAttribute('aria-invalid') === 'true' && c.value.trim()) {
        c.removeAttribute('aria-invalid');
        const err = document.getElementById('e-' + c.name); if (err) err.textContent = '';
      }
    });
  }

  // 3 · barra fija de WhatsApp en móvil
  const barra = document.getElementById('barra-movil');
  const portada = document.querySelector('.portada');
  const cierre = document.querySelector('.cierre');
  if (barra && portada && 'IntersectionObserver' in window) {
    let enPortada = true, enCierre = false, enRegalos = false;
    const pinta = () => barra.classList.toggle('ver', !enPortada && !enCierre && !enRegalos);
    const regalos = document.getElementById('regalos');
    if (regalos) new IntersectionObserver(([e]) => { enRegalos = e.isIntersecting; pinta(); }, { threshold: 0.15 }).observe(regalos);
    new IntersectionObserver(([e]) => { enPortada = e.isIntersecting; pinta(); }, { threshold: 0.05 }).observe(portada);
    if (cierre) new IntersectionObserver(([e]) => { enCierre = e.isIntersecting; pinta(); }, { threshold: 0.2 }).observe(cierre);
  }
})();
