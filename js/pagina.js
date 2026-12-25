// lo que funciona con o sin 3D: el formulario
(function () {
  var f = document.getElementById('cuenta'), c = document.getElementById('tarea'), a = document.getElementById('aviso');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = c.value.trim();
    if (t.length < 4) { a.textContent = 'Escribe la tarea en una línea y te contesto sobre ella.'; c.focus(); return; }
    a.textContent = '';
    window.open('https://wa.me/' + f.dataset.wa + '?text=' + encodeURIComponent('Hola Gerard, esta es la tarea que más horas me come: ' + t), '_blank', 'noopener');
  });
})();
// el 3D se pide cuando la portada ya está pintada
requestAnimationFrame(function () { setTimeout(function () { var s = document.createElement('script'); s.src = 'js/escena.js?v=1220'; document.body.appendChild(s); }, 0); });
