# REFERENTES · hero fijo con capucha (pin + scrub) · 6-dic


Medido por su descripción pública (ficha, código o artículo). SIN capturas a 390 y 1440: el PC1 tenía 0,5 GB de RAM libre y la regla prohíbe abrir navegador con menos de 1 GB.
Solo 2 de los 10 son de 2026 confirmados; el resto es el patrón canónico de 2020-2025. Ninguna ficha de Awwwards 2026 dice en público qué técnica usa.

| # | Referente | Año | Qué hace (dato) |
|---|---|---|---|
| 1 | Apple AirPods Pro (página de producto) | patrón canónico | Escena fija y secuencia de fotogramas en canvas atada al scroll; la página no baja hasta que acaba la secuencia |
| 2 | More Nutrition «You Deserve More» (Awwwards SOTD, 3-nov-2025) · awwwards.com/more-nutrition-you-deserve-more.html | 2025 | Fotograma a fotograma ligado al scroll con GSAP, en lugar de reproducir el vídeo |
| 3 | GSAP helper imageSequenceScrub · gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub | oficial | ScrollTrigger con scrub sobre una secuencia; pin del contenedor |
| 4 | «Hero scrub» de 21st.dev (@jean.duthil13) | 2025-26 | La imagen crece de miniatura a pantalla completa mientras pasan los fotogramas; con pin; respeta prefers-reduced-motion; adaptado al móvil |
| 5 | Kombai «Hero Scrub Glen» | 2025-26 | Hero fijo con 700-800vh de recorrido y ~120 fotogramas; textos que entran y salen en tramos fijos; al subir, todo al revés |
| 6 | Brandon Yasin, portfolio (SOTD; Codrops 4-nov-2026) | 2026 | Entrada en dos fases: primero se revela, luego sigue el contenido. GSAP 3.14 + Lenis |
| 7 | Victor Furuya (elemento Awwwards 2026) | 2026 | clip-path + ScrollTrigger + SplitText |
| 8 | CodePen luis-lessrain/zxGjErP | 2025 | Vídeo sincronizado con ScrollTrigger y clip-path que se abre para mostrarlo |
| 9 | Codrops (gridmorphic) «Pinned image mask reveal on scroll», 5-sep-2025 | 2025 | Imagen fija con máscara que se abre con el scroll |
| 10 | Codrops «Sticky Grid Scroll» (GSAP + ScrollTrigger + Lenis) | 2025 | Envoltorio fijo y el tramo de scroll mueve lo de dentro; los siguientes bloques van con poco margen |

## Qué copio de cuál (5 líneas)
1. De Apple AirPods (1) y More Nutrition (2): escena fija y el gesto de quitarse la capucha fotograma a fotograma con el scroll (vídeo con los 82 fotogramas clave, cargado entero en memoria). La página no baja hasta acabar.
2. De «Hero scrub» (4): la imagen se acerca durante el gesto hasta dejar la cara grande y centrada; movimiento reducido = fundido simple.
3. De Kombai (5): el texto sale en un tramo fijo (6-28 %) y al subir todo vuelve al revés; al final, una pausa corta (8 %) con la cara quieta antes de soltar la página.
4. De la máscara de Codrops (9): los bordes del lienzo pasan de fundido a un lado a fundido suave en los cuatro lados, con negro detrás.
5. Del helper oficial (3): un solo timeline con scrub 0,6 y pin en la sección; nada de vídeo que se reproduce solo.

Fuentes: https://www.awwwards.com/more-nutrition-you-deserve-more.html · https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub · https://21st.dev/@jean.duthil13/components/hero-scrub · https://kombai.com/gallery/inspirations/hero_scrub_glen/ · https://tympanus.net/codrops/2026/11/04/brandon-yasin-portfolio/ · https://www.awwwards.com/inspiration/home-victor-furuya-26 · https://codepen.io/luis-lessrain/pen/zxGjErP · https://tympanus.net/codrops/hub/author/gridmorphic · https://tympanus.net/codrops/?p=106424

## Capturas de los referentes (vuelta 5)
Están en `C:\Users\PC\COORDINACION\WEB_GERARDLEON_HERO_06DIC\referentes_capturas\`, con la hoja en `HOJA_REFERENTES.jpg`. Son imágenes de terceros: NO van al repo público. El coordinador se las pasa al P2.
- Apple AirPods Pro (1): 5 fotogramas reales de su secuencia fijada (1, 37, 74, 110 y 147 de 147), bajados de su CDN público. Es la tira que se compara con nuestra tira de la capucha (0, 25, 50, 75 y 90 %).
- More Nutrition (2), Kombai Glen (5), Brandon Yasin (6) y Codrops Sticky Grid (10): la imagen pública de su página (og:image), es decir, el primer plano del hero.
- 21st.dev Hero scrub (4): su og:image es una tarjeta genérica, sin la pieza. No sirve para comparar.
- Sin captura: Victor Furuya (7), CodePen (8) y Codrops gridmorphic (9); sus páginas no publican imagen. GSAP helper (3) es la misma secuencia de Apple.
Límite: son imágenes fijas. El efecto de scroll de cada referente solo se ve en su web, con un navegador.
