# PRUEBA · hero fijo con capucha · 6-dic

ESTADO: SIN PROBAR EN NAVEGADOR. El PC1 tenía 0,47-0,51 GB de RAM libre (estado.py, 3 lecturas entre las 19:05 y las 19:30). Con menos de 1 GB no se abre navegador.

Hecho sin navegador:
- Sintaxis de app.js: node --check OK.
- Vídeos heroV_d.mp4 y heroV_m.mp4: 82 fotogramas, todos clave (ffprobe), así que se pueden recorrer fotograma a fotograma.
- Encuadre calculado con el último fotograma medido sobre una rejilla (la cabeza centrada en x 0,72 / y 0,27 del lienzo de PC y en 0,52 / 0,27 del lienzo de móvil).

Pendiente (con más de 1 GB libre o en el P2): un Chromium headless, 390x844, 360x780 y 1440x900, capturas en scroll 0, a mitad de la capucha (≈50 % del pin) y con la cara entera (100 % del pin); scroll horizontal = 0; errores de consola = 0; LCP del móvil apuntado; prefers-reduced-motion.
Capturas: aún no hay.

## Vuelta 2 (arreglos del revisor-web) · commit 34e6701, local, sin push
Sin navegador (el turno es de otra sesión). Solo node --check OK. Hay que volver a pasar las capturas de _revision\ (390, 360 y 1440; 0 %, mitad y cara entera, justo después) y comprobar:
1. que al arrastrar no hay parpadeo (canvas con el último fotograma; el vídeo ya no se ve);
2. que en el móvil no se ve nada detrás de la cara (fondo negro desde el inicio) y en PC el negro llega al 4-24 % del pin;
3. que la salida es un fundido y que la escena sube a unos 3/4 de la velocidad mientras entra «Te escriben»;
4. que en el móvil no hay ninguna etiqueta de agente durante la entrada ni punteros mientras se quita la capucha.

## Vuelta 3 (FAIL de la vuelta 2) · commit 4161a65 · rama revision-hero-06dic (main sigue en e58fc29)
Sin navegador. node --check OK; grep «Claude» en html/js/css/md de la web = 0. Hay que comprobar:
1-2. que no hay ningún puntero, etiqueta ni caja de selección durante el tramo fijo, en PC ni en móvil (html.hf-entrada), y que el agente «Claude» ahora es «Dirección»;
3. que la escena se funde entera dentro del tramo fijo (del 100 % al 114 %) y que, al soltarse la página, no queda nada del inicio que se mezcle con la sección siguiente.
Tramo fijo: 1,85 pantallas en PC y 1,65 en móvil.

## Vuelta 4 (FAIL de 4161a65) · rama revision-hero-06dic
Sin navegador. node --check OK. Hay que comprobar:
1-2. punteros, etiquetas, cajas de selección y la barra «12 · Parar · 1x · Tour» ocultos (html.hf-entrada) desde el 0 % hasta que «Te escriben» ha entrado entero (fin del tramo + 18 % de pantalla de scroll); que vuelven con un fundido de 0,6-0,8 s, ya en «Te escriben»;
3. que ya no hay hueco: «Te escriben» (.tras-inicio, margin-top -100svh) está debajo del final del tramo fijo, invisible, y aparece con un fundido nada más soltarse la página, con su titular a unos 104-160 px del borde de arriba (es el padding propio de la sección).
Referentes: REFERENTES.md (copia en el repo: revision/REFERENTES.md, solo en esta rama).

## Vuelta 5 (FAIL de d1b5dfc, informe del P2 REVISION_HERO_GERARD_V4)
Sin navegador. node --check OK. Hay que comprobar:
1 y 4. que los fundidos van encadenados DENTRO del tramo fijo: «Te escriben» entra entre el 0,94 y el 1,14 del timeline y la cara se va entre el 0,98 y el 1,18 (el tramo fijo es de 1,18). No debe haber ningún punto sin cara ni titular, ni hueco. El tramo fijo pasa a 1,92 pantallas en escritorio y 1,71 en móvil;
2. que los punteros y la barra solo vuelven con la página ya suelta y el titular h2 de «Te escriben» entero por debajo de la cabecera (+8 px); se vuelven a ocultar mientras el h2 cruza la cabecera y regresan cuando ya ha salido;
3. que no aparece «QA»: ahora se llama «Pruebas» (0 «QA» en index.html, app.js y page-text.md).
Capturas de los referentes: referentes_capturas\HOJA_REFERENTES.jpg.
