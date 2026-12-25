# Rendimiento y navegación global

## Decisiones confirmadas · 22 de octubre de 2026

- Mantener el diseño, las animaciones y la densidad de los efectos. Optimizar trabajo redundante y carga de recursos antes de reducir calidad.
- Integrar StaggeredMenu del adjunto del usuario, adaptado a League Gothic y la paleta Sangria / Jade / Pebble.
- Enlaces a Inicio, Proyectos, Mi stack, Sobre mí y Contacto. Seleccionar una sección ejecuta salida con desplazamiento y fade, cambio de escena mientras está oculta y entrada inversa; no recorre las secciones intermedias.
- El menú suspende la interacción con la escena. Tiene cierre por Escape, control de foco y alternativa inmediata con movimiento reducido. Navegar desde una ficha abierta limpia la ficha y su selección para recuperar el mapa de proyectos.
- Subir el nuevo portfolio a `RubyPG/Portfolio-Web`, directamente sobre `main`, conservando el historial anterior. Se versionan `portfolio-web/`, `portfolio-vault/` y las normas/documentación de raíz. `_archive/`, `_temp/`, dependencias, compilados y secretos quedan excluidos.

## Parón de la portada en la primera visita · 25 de diciembre de 2026

Con Chrome en Windows, la portada se quedaba congelada entre 1,5 y 5 s justo al irse la pantalla de carga. La entrada del Hero ocurría durante el parón y no llegaba a verse.

- **Causa:** las ondas creaban sus tres programas WebGL en su primer fotograma y preguntaban enseguida si estaban listos. Esa pregunta (`LINK_STATUS`) detiene la página hasta que Windows termina de compilarlos, y OGL también la hace dentro de su constructor `Program`. El retrato hacía lo mismo bajo la carga, con esperas de menos de 30 ms. Chrome guarda el resultado en el perfil, por eso se notaba sobre todo en la primera visita.
- **Segunda causa:** el shader del campo escribía cinco veces una función con las tres ondas posibles. Tardaba unos 1,7–2,1 s en compilar y, aun esperándolo, su primer dibujo volvía a detener la página; también en la segunda visita.
- **Cambio:** [`DeferredProgram`](../portfolio-web/src/components/ui/deferred-program.ts) envía los shaders sin preguntar nada. Ondas y retrato consultan cada 50 ms un aviso que no bloquea (`KHR_parallel_shader_compile`, como el radar) y no dibujan hasta recibirlo. Las ondas se preparan bajo la pantalla de carga; la foto original sigue visible hasta que el retrato está listo. El shader del campo lleva ahora una sola onda y calcula las cinco alturas en un bucle: compila en 0,1–0,2 s.
- **Si algo falla:** sin WebGL2 o con un shader defectuoso, la portada funciona como antes, con la foto y sin ondas. En un navegador sin ese aviso, las ondas preguntan justo antes de dibujar. Comprobado en Chrome quitando WebGL, rompiendo los shaders, ocultando el aviso y perdiendo el contexto: igual que la versión anterior.

| Primera visita: mayor salto entre fotogramas al irse la carga | Antes | Después |
| --- | --- | --- |
| 1366 × 700 | 1,5–4,6 s | 37–49 ms |
| 1440 × 900 | 1,9–2,6 s | 44–46 ms |
| Móvil simulado, 390 × 844 | 2,0–4,3 s | 39–46 ms |
| Movimiento reducido, 1440 × 900 | 1,8–2,5 s | 154–192 ms, de la hidratación y del [terreno, ya resuelto](#el-terreno) |
| Segunda visita | 270–393 ms | 22–27 ms |

Chrome headless en Windows con gráfica integrada Intel (Direct3D 11), exportación estática y un perfil nuevo en cada primera visita. Son datos de un solo equipo. En 10 visitas a 1366 × 700, ninguna llamada de estos shaders detiene la página 2 ms o más; antes, 2,1–2,2 s.

- **Mismo aspecto:** el shader anterior y el nuevo pintan 72 imágenes idénticas byte a byte en cada uno de los cuatro motores probados (Direct3D 11, OpenGL, Vulkan y por software). Las capturas de la portada difieren lo mismo que dos capturas de la versión anterior entre sí. Entrada del Hero, ida y vuelta a Proyectos, menú, ficha y movimiento reducido, comprobados sin cambios y sin avisos en consola. Duraciones y curvas no cambian. JS inicial: +1,3 KB (+0,4 KB gzip).
- **Pruebas:** `tests/deferred-program.test.cjs` monta los dos motores con OGL real sobre una GPU simulada y falla si alguien hace una pregunta que bloquea mientras se compila.
- **Pendiente:** falta probar en un móvil real, en Safari y en Firefox.

### El terreno

El terreno (`topography-engine.js`) detenía la página dos veces en la primera visita. La segunda no se conocía.

- **Al prepararse:** preguntaba por cada shader y cada programa nada más enviarlos. Ahora los envía juntos y consulta cada 50 ms el mismo aviso que las ondas. El SVG sigue puesto hasta que está listo. Si para entonces ya se ve Proyectos, toma el progreso y la actividad de ese momento.
- **En la primera ida a Proyectos:** el shader del relieve llenaba dos texturas a la vez. Chrome en Windows lo compilaba de nuevo al dibujarlo por primera vez. Ahora llena una textura por pasada, con la misma fórmula. La GPU tarda 0,33 ms por relieve en vez de 0,19.
- **Ondas con movimiento reducido:** el bloqueo del terreno tapaba otro. El controlador de la gráfica sigue trabajando un momento después de que Chrome dé los shaders por listos, y dibujar antes detenía la página entre 250 y 290 ms. Las ondas esperan ahora 250 ms más: con movimiento reducido aparecen unos 0,3 s más tarde y, con movimiento normal, la espera queda bajo la pantalla de carga.
- **En pausa o en una pestaña oculta:** si el terreno termina con el menú o una ficha abiertos, pinta un fotograma; si la pestaña está oculta, lo pinta al volver. Así no queda un hueco.

| Primera visita | Página detenida al prepararse: antes | Después | Mayor salto en la primera ida a Proyectos: antes | Después |
| --- | --- | --- | --- | --- |
| 1366 × 700 | 145–191 ms | 16–31 ms | 137–146 ms | 27–37 ms |
| 1440 × 900 | 165–245 ms | 9–15 ms | 155–171 ms | 29–31 ms |
| Móvil simulado, 390 × 844 | 155–163 ms | 17–21 ms | 138–142 ms | 31–38 ms |
| Movimiento reducido, los tres tamaños | 122–160 ms | 5–42 ms | no se dibuja | no se dibuja |

Mismo equipo y mismo método que arriba: 18 visitas antes y 26 después, alternadas y con un perfil nuevo en cada una. El terreno ya no causa ningún fotograma de más de 50 ms. En una visita a 1366 × 700 la ida tuvo además saltos sueltos de hasta 108 ms, sin trabajo del terreno en la página, que no se repitieron. Bajo la pantalla de carga queda el salto del arranque, que no es del terreno.

- **Mismo aspecto:** con el mismo reloj y el mismo cursor, el motor anterior y el nuevo pintan imágenes idénticas byte a byte en Direct3D 11 (escritorio y móvil simulado), Vulkan y por software. Transición de ida y vuelta, menú, ficha y movimiento reducido, sin cambios ni avisos en consola.
- **Si algo falla:** sin WebGL o con un shader defectuoso se queda el SVG; al perder el contexto vuelve el SVG y el terreno se prepara otra vez. En un navegador sin el aviso pregunta a los 50 ms y espera lo que falte, como antes. Comprobado en Chrome: igual que la versión anterior.
- **Pruebas:** `tests/topography-lifecycle.test.cjs` falla si alguien pregunta por un shader que aún compila, si se pierde el progreso o la actividad, si queda un hueco o si un shader vuelve a llenar dos texturas.

## Tirón de Mi stack → Sobre mí · 24 de diciembre de 2026

Rubén nota un tirón en este paso. Repaso de todas las transiciones, el menú y la ficha.

- **Causa reproducida:** la capa personal es transparente durante los primeros 300 ms, pero el radar ya dibujaba a cada fotograma. Sin presentarse, esos dibujos se acumulaban en la cola de la GPU y el hilo principal se bloqueaba al hacerse visible la capa. Ocurría en cada visita.
- **Segunda causa posible, solo en la primera visita:** los cinco programas WebGL del radar se compilaban de forma síncrona al empezar el movimiento. En Windows esa compilación puede ser más lenta que en el entorno de prueba; no se ha medido allí.
- **Cambio:** el radar solo dibuja con la capa por encima de opacidad 0. Sus shaders se compilan sin bloquear (`KHR_parallel_shader_compile`) y se pinta un fotograma oculto con Mi stack en reposo. El terreno deja de dibujar cuando el suelo Sangria ya lo tapa. Duraciones, curvas y diseño no cambian.

| Mi stack → Sobre mí, 1440 × 900 | Antes | Después |
| --- | --- | --- |
| Mayor salto entre fotogramas | 1.142–1.208 ms | 78–85 ms |
| Fotogramas en la transición | 29 | 45–46 |
| Fotogramas del radar dibujados sin verse | 20 de 29 | 0 de 24 |
| Programas compilados durante la transición | 5 | 0 |

Chromium headless con WebGL por software (SwiftShader), build de producción. Sirve para comparar, no representa los FPS de un equipo con GPU. En este entorno por software cada fotograma del radar cuesta unos 70 ms.

Con los dibujos WebGL anulados y la CPU frenada ×4, las escenas, el menú y la ficha se mantienen en 17–20 ms de mediana: DOM y JavaScript no son el límite. Hero → Proyectos conserva un salto de unos 300 ms la primera vez en este entorno; dibujar el terreno por adelantado no lo redujo de forma apreciable y se descartó.

## anime.js única y carga diferida · 14 de diciembre de 2026

Medición sobre `next build` de producción: suma de los scripts referenciados por `index.html`, gzip -9 calculado localmente.

| Medida | Antes | Después |
| --- | --- | --- |
| JS inicial | 908.181 B (286.916 gzip) | 801.372 B (245.779 gzip) |
| anime.js + escenas | en el chunk inicial, junto a GSAP | chunk diferido de 38.942 B (15.034 gzip) |
| Retrato | PNG 1.202.878 B | WebP sin pérdida 820.688 B |

Lighthouse 13.8 (Chromium headless, `next start` local, 3 ejecuciones, mediana):

| | Móvil antes | Móvil después | Escritorio antes | Escritorio después |
| --- | --- | --- | --- | --- |
| Rendimiento | 61 | 64 | 58 (una de 3 en 95) | 97 |
| LCP | 8,4 s | 6,6 s | 1,5 s | 1,2 s |
| TBT | 570 ms | 500 ms | 260 ms | 10 ms |
| CLS | 0 | 0 | 0,75 (una de 3 en 0) | 0 |
| Peso total | 1.602 KB | 1.204 KB | 1.602 KB | 1.204 KB |

Son datos de laboratorio con red y CPU simuladas, no de campo. En móvil, el LCP es el retrato y lo retrasa sobre todo el cargador inicial; una versión WebP con pérdida queda pendiente de decisión de Rubén. Las fuentes ya se sirven en WOFF2 con `font-display: swap`; las imágenes de proyectos se cargan con la ficha.

## Corrección del menú

Registro histórico de la versión con GSAP, retirada el 14 de diciembre de 2026 ([ADR 0001](decisiones/0001-anime-js-unica-libreria-de-animacion.md)).

El desplazamiento inicial `translateX(100%)` del CSS se interpretaba como píxeles al inicializar GSAP. Animar solo `xPercent` conservaba ese desplazamiento adicional, dejando el panel fuera de posición. La animación ahora restablece `x: 0` explícitamente y se inicializa cuando termina la carga, con el menú visible para medirlo. El CSS sigue ocultando los paneles antes de hidratar.

El botón conserva fondo Sangria, texto Pebble e icono Jade en todas las secciones, sin cambiar de tema antes de que llegue el panel. Mantiene contraste durante los bloqueos de navegación y un borde Jade al pasar el ratón.

La regresión prueba desplazamientos previos equivalentes a paneles de 320 y 520 px y la espera durante la carga, además de los ciclos de apertura, cierre, foco y movimiento reducido. Usa GSAP sobre objetos con ambos canales de desplazamiento; no verifica la descomposición CSS ni el renderizado en un navegador. Las cinco suites, build, tipos, ESLint y formato pasan. Se ha reiniciado el servidor local con la build corregida; queda pendiente su comprobación visual por la restricción de acceso descrita abajo.

## Legibilidad móvil · 1 de noviembre de 2026

Rubén informa de que el portfolio se lee demasiado pequeño en su Oppo Reno8 Pro 5G. El viewport ya era correcto (`width=device-width, initial-scale=1`); la causa observada es la escala tipográfica: etiquetas de 12–15 px, párrafos de proyecto de 14 px en dos columnas estrechas y cuerpo de 16 px en Sobre mí y Contacto.

- Hasta 899 px: cuerpo de 18 px, texto secundario de 17 px, metadatos de 16 px y acciones de 18 px. Se corrigen también los tamaños locales de menú, formulario y secciones. Escritorio conserva su escala.
- Stack: dos columnas de tecnologías principales, nombres de 17 px y SVG de 48 px, con separación mayor. El contenido conserva su scroll interior.
- Selección de proyecto: resumen a una columna en vertical, con scroll propio y límite inferior medido desde el pie. La captura reserva más espacio para leer; las geometrías de selección y ficha siguen compartidas. Al elegir un proyecto nuevo se vuelve al comienzo del resumen; al volver de la ficha se conserva la lectura.
- Zoom: `pan-y pinch-zoom`, guardas para gestos de varios dedos y viewport ampliado. El resumen conserva los gestos de lectura y no abre la ficha al desplazarse. El controlador no cambia de escena durante el zoom; restaura su ancla al volver a 1× y soltar los dedos.
- Verificación: 81 pruebas, TypeScript, ESLint, formato, build y exportación estática de 52 recursos correctos. Chromium con emulación móvil (393 px, DPR 2,75), vistas de 320–844 px, tablet 768 × 1024 y composición de escritorio 1440 × 900. Sin overflow horizontal. El deslizamiento táctil sintetizado del resumen mueve `scrollTop` de 0 a 86 sin abrir la ficha; un pellizco de dos contactos amplía a 3,93× sin cambiar de escena. También se verificó pan a 2× y regreso a 1×. Falta la comprobación en el Oppo físico y con sus ajustes personales. El detector sólo señala Arial, conservada por identidad previa.

Capturas y auxiliares locales en `_temp/output/playwright/readability-*.png`. Publicado `817c9ff` el 1 de noviembre: [build y deploy correctos](https://github.com/RubyPG/Portfolio-Web/actions/runs/41315705665). La URL pública responde HTTP 200, contiene el resumen desplazable y sirve los nuevos tamaños en la emulación móvil; consola sin errores.

## Fluidez del entorno · 31 de octubre de 2026

Petición vigente: mejorar el fondo de proyectos y la transición Mi stack → Sobre mí, incluidos los ángulos, conservando la dirección visual y anime.js.

- **Topography:** objetivo de 60 dibujos/s con cadencia estable a 60/90/120 Hz cuando hay soporte de texturas flotantes; fallback de 30 fps en el camino de cálculo directo. El campo de alturas conserva su cadencia de 30 Hz en reposo, se reutiliza entre dibujos y se invalida al interactuar o cambiar la rejilla. Cámara/uniforms constantes se cachean. Resize sin cambios ya no borra ni redibuja. Sólo se compilan los tres programas necesarios para el preset actual; se elimina el cálculo de fragmentación descartada, manteniendo antialias y límites de resolución. El autofocus vuelve al plano general al salir el cursor, sin esperar a que desaparezca el rastro.
- **Mi stack → Sobre mí:** duración de 2,1 s y endpoints conservados. Plano y radar giran con el mismo progreso de 0° a 64°; la perspectiva compensa el ancho. SVG frontales, encaje antes del cruce y texto con desplazamiento/giro menores. El render evita lecturas repetidas de estilos y cálculos/promociones de iconos ya ocultos.
- **Ecos del radar:** el progreso sólo invalida el siguiente frame GPU; cámara y SVG se pintan juntos una vez, evitando una pintura previa con la cámara anterior. Las invalidaciones se agrupan y también funcionan con cámara estática, velocidad cero y movimiento reducido. Se cachean opacidad e intensidad del barrido.
- **Verificación de navegador:** Chromium local, escritorio 1440 × 900, tablet 768 × 1024 y móvil 390 × 844. Ida/vuelta, 34 SVG, contenido final, scroll interior y movimiento reducido comprobados sin errores ni overflow. En muestras finales de 1,2 s, Topography registró 59,94 actualizaciones/s en móvil y 60,15 en escritorio; intervalos máximos observados de 17 y 20,9 ms respectivamente. Son llamadas de render observadas en ese navegador, no FPS presentados por la GPU ni una garantía para teléfonos físicos. El paso de Stack a About no registró tareas largas de más de 50 ms en la muestra local.
- **Validación de código:** 79 pruebas, TypeScript, ESLint, formato y build de producción correctos.
- Capturas de esta revisión en `_temp/terrain-fluid-*.png`, `_temp/motion-after-*.png` y `_temp/motion-fluid-*.png`. Regresiones de pacing/caché/resize, coherencia de ángulos y ciclo de vida del radar en `portfolio-web/tests/`.

## Publicación · 31 de octubre de 2026

Publicado `f9955fa` en `main` por petición expresa de Rubén. [La ejecución de GitHub Actions](https://github.com/RubyPG/Portfolio-Web/actions/runs/41249504488) terminó con `success` en build y deploy. La exportación local validó 52 recursos; CI superó lint, las 79 pruebas, compilación y verificación de la exportación.

[La web pública](https://rubypg.github.io/Portfolio-Web/) responde HTTP 200 y sirve el mapa topográfico nuevo. Los 17 recursos únicos enlazados mediante `src`/`href` y el SVG de anime.js responden 200. En Chromium se comprobaron Hero → Proyectos, selección/cierre de Sophos y Mi stack → Sobre mí; 34 SVG presentes en el radar, sin errores ni advertencias de consola y sin desbordamiento horizontal. Captura local: `_temp/output/playwright/published-about.png`. La revisión responsive y de movimiento reducido descrita arriba se hizo antes del despliegue; no se repite como una auditoría completa de la web pública.

## Cambios de rendimiento históricos

El carrusel y las partículas citados en esta revisión se archivaron el 31 de octubre; la implementación y validación del mapa vigente están en [Coreografía del entorno](base-tecnica-y-visual.md#coreografía-del-entorno-con-animejs).

- Fuentes reales convertidas a WOFF2, conservando originales y licencias. Los dos archivos servidos pasan de 109.848 a 50.368 bytes (−54,1 %). Validación de glifos, contornos, métricas, mapas de caracteres, nombres y variaciones.
- PNG recompreso sin pérdida: 1.385.044 → 1.202.878 bytes (−13,2 %), con RGBA y dimensiones idénticos. Se mantiene PNG, sin modificar retrato, máscara ni transparencia. La huella actual está en [Base técnica y visual](base-tecnica-y-visual.md).
- Radar separado del JavaScript inicial mediante importación diferida. Se prepara al entrar en stack y conserva los valores de cámara recibidos mientras se descarga. La alternativa de flujo natural lo prepara por proximidad.
- El controlador de escenas solo escribe visibilidad, atributos, estado y cámara cuando cambian. Las transiciones que no giran el radar ya no reconstruyen sus parámetros en cada fotograma.
- Los efectos evitan trabajo repetido ante cambios de transformaciones de sus antecesores, ajustes idénticos o redimensionados sin cambio de tamaño. Conservan sus límites de resolución y los parámetros visuales.
- TechText prepara los glifos al estar disponible su sección y difiere los redimensionados mientras está oculta. El texto HTML permanece accesible y sirve de alternativa sin efecto.
- El contador de carga se actualiza cada 100 ms y se pausa con la pestaña oculta; la barra mantiene su animación continua y el tiempo final se calcula al terminar.
- El filtro Floyd del retrato produce los mismos bytes en siete tamaños probados. Redimensionados repetidos no reconstruyen sus texturas y el cursor exterior deja de activar pasadas del retrato. El carrusel evita invalidarse ante callbacks o progresos idénticos; las partículas no redibujan estados sin cambios.
- En pruebas con GPU sustituida por un registrador, el radar conserva uniforms y contactos durante 60 fotogramas horizonte → cenital, mientras las asignaciones del buffer dinámico pasan de 60 a 1. PatternWaves reutiliza su campo congelado durante la salida, manteniendo los estados de shaders.

## Verificación histórica y límites

Build de producción, TypeScript, ESLint, formato y cinco suites de pruebas permanentes: correctos. El detector Impeccable no encuentra incidencias en el menú y las superficies ajustadas. Comparación de los scripts modernos incluidos en el HTML de producción (excluido `nomodule`): 724.953 → 714.832 bytes; gzip calculado localmente: 224.268 → 220.302 bytes. Incluye el nuevo menú. Son tamaños de artefactos, no una captura de transferencia de red.

Las pruebas permanentes de `portfolio-web/tests/` ejecutan código real de los controladores, con anime.js real (GSAP en las versiones anteriores al 14 de diciembre de 2026) y sustitutos explícitos para DOM/canvas/GPU. Comprueban gestos nuevos frente a inercia, saltos directos del menú, entrada y reversa, foco, limpieza, visibilidad y movimiento reducido. No son capturas ni pruebas de píxeles.

En aquella revisión, la comprobación visual y la medición real de FPS/Core Web Vitals quedaron pendientes por una denegación de acceso al origen local. La revisión del 31 de octubre sí dispone de acceso y queda documentada arriba. No sortearla mediante otro puerto, hostname o herramienta. Los ahorros de bytes y de operaciones redundantes no se presentan como una medición de velocidad del navegador.

## Despliegue de GitHub Pages

El usuario espera que [GitHub Pages](https://rubypg.github.io/Portfolio-Web/) muestre la versión nueva. La revisión encontró que seguía publicado el último despliegue Astro de julio: los pushes de la nueva web no tenían workflow de publicación. Se añade `.github/workflows/deploy-pages.yml` para construir y publicar desde `main`, con ejecución manual disponible. Pages ya estaba configurado para GitHub Actions y sin dominio personalizado.

- El build se ejecuta dentro de `portfolio-web/`, con Node 24.22.1 y su npm 11.19.1. El lockfile se ha completado con esa versión de npm para incluir las dependencias opcionales/peer de WASM que impedían `npm ci`, conservando las versiones de los paquetes existentes. ESLint, las pruebas y la verificación de los recursos exportados preceden al despliegue.
- `STATIC_EXPORT=true` activa `output: "export"`; `NEXT_PUBLIC_BASE_PATH` recibe el prefijo de Pages, actualmente `/Portfolio-Web`. Las imágenes, SVG y fuentes usan un helper común; los chunks y las importaciones diferidas usan el `basePath` de Next. Las fuentes conservan sus nombres y métricas.
- Se publica únicamente `portfolio-web/out/`, sin archivo, vault, código fuente ni dependencias. El workflow utiliza los permisos de Pages y OIDC de GitHub; no necesita credenciales de FTP.
- Sin esas variables, `npm run build` y `npm start` conservan el modo servidor local. Hostinger sigue siendo una opción independiente pendiente de configuración; no se reactiva el workflow FTP antiguo.
- La exportación local para `/Portfolio-Web` compila y valida 50 recursos referenciados en HTML/CSS. Las cinco suites y ESLint pasan. Estas comprobaciones validan la publicación y las rutas; no equivalen a una revisión visual de las animaciones.

Estado de publicación: **publicado y comprobado el 22 de octubre de 2026 a las 14:49 UTC**. La primera ejecución detectó el lockfile incompleto, corregido en `a23975d`. La siguiente superó las comprobaciones, pero quedó esperando antes de asignar un runner a `deploy`; se canceló y se lanzó [la ejecución manual #15 del mismo código](https://github.com/RubyPG/Portfolio-Web/actions/runs/39797081643). Esta recibió runner a las 14:44:43 UTC y su paso `Deploy to GitHub Pages` terminó con `success` a las 14:44:52 UTC. El estado global seguía retrasado. GitHub confirmó una [incidencia de procesamiento de resultados de Actions](https://www.githubstatus.com/incidents/q29p76qtnkyk) desde las 14:18 UTC, coherente con esa demora. No se modificó el workflow ni se relanzó otra ejecución por ese retraso.

La URL pública responde HTTP 200 con FULLSTACK, el menú nuevo, stack, sobre mí y contacto, sin marcadores del antiguo Astro. Los 17 recursos únicos referenciados por `src`/`href` bajo `/Portfolio-Web/` responden 200, incluyendo chunks, estilos, fuentes, retrato y logos. La Hero nueva también se ha observado en el navegador público. Es una comprobación de publicación, no una auditoría completa de interacciones o FPS. El entorno `github-pages` conserva la política que permite `main`, sin revisores, temporizador ni reglas personalizadas adicionales; no se han alterado sus protecciones.

Referencias: [exportación estática de Next.js](https://nextjs.org/docs/app/guides/static-exports), [basePath](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath) y [workflows de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
