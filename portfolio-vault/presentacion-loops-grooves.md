# Presentación de Loops n’ Grooves

Hecha el 25 de diciembre de 2026. Se abre desde el mapa de proyectos con «Ver proyecto» o con su [enlace directo](#enlace-directo). Objetivo de Rubén: que le contraten, enseñando el proyecto y cómo trabaja con Claude. Por qué vive dentro de la ficha: [ADR 0002](decisiones/0002-presentacion-propia-dentro-de-la-ficha.md).

## La idea

La tienda vende música, así que el proyecto se cuenta como un disco. Los 176 commits son la onda de la portada, siete pistas que se pueden escuchar y los surcos del vinilo del final. Claude toca; Rubén produce.

| Parte | Qué enseña | Código en `case-studies/loops-grooves/` |
| --- | --- | --- |
| Portada | Qué es la tienda y quién hace qué. Cada barra de la onda es un commit que se puede leer. | `Opening`, `CommitWave` |
| Producto | Nueve pantallas de la tienda y de su panel. | `Product`, `SliceImage` |
| Doce días | Los commits por área y día, y 22 segundos de música hecha con ellos. | `Tracks`, `commit-beat.ts`, `beat-player.ts` |
| Un pedido | El camino de una compra, y qué pasa si se pierde el aviso de Stripe. | `OrderPath`, `order-route.ts` |
| Con Claude | Una sesión resumida, las normas escritas, cinco sesiones a la vez y una herramienta medida antes de adoptarla. | `Session`, `Rules`, `Branches`, `Trial` |
| Mis decisiones | Tres decisiones, el mismo día un año antes y los créditos, con «Hablemos». | `Decisions`, `YearBefore`, `Credits` |

El recorrido automático (`use-presentation.ts` y `tour.ts`) se detiene en cada bloque con `data-tour`: su valor es el tiempo de lectura en milisegundos. Cualquier gesto lo para.

## Enlace directo

<https://rubypg.github.io/Portfolio-Web/loops-grooves/>

- Abre la presentación sin pasar por la portada ni por el mapa. «Volver a proyectos» lleva al mapa, y desde ahí se sigue viendo el portfolio.
- Hay que copiarlo tal cual. GitHub Pages distingue mayúsculas: en minúsculas da un error 404.
- Al compartirlo enseña título, descripción e imagen. Los textos están en `share`, dentro de [`projects.ts`](../portfolio-web/src/data/projects.ts).
- La imagen es `caso/compartir.jpg`, de 1200 × 630 px: el logo, el titular, dos capturas y la onda de los 176 commits. Es una imagen fija; si cambia uno de esos datos, hay que rehacerla.

Por qué es una dirección del mismo portfolio: [ADR 0003](decisiones/0003-cada-proyecto-tiene-su-direccion.md).

## De dónde sale cada dato

Regla: no se enseña nada que no se pueda demostrar. Si cambia un dato en el origen, se cambia aquí y en el código.

| Dato | Fuente |
| --- | --- |
| 176 commits, sus horas (de España), líneas y mensajes resumidos | Historial de la tienda del 13 al 24 de diciembre de 2026, sin fusiones ni commits automáticos. El reparto por áreas está hecho a mano en `history.ts`. |
| Todos llevan la firma de Claude | 173 con `Co-Authored-By` y 3 firmados directamente por Claude. |
| «Rehecha en 12 días» | Del 13 al 24 de diciembre. Hubo commits en nueve de esos días. La primera versión, en Astro, empezó en noviembre de 2025. |
| Qué se aprovechó y qué es nuevo; seguir en Astro o cambiar | ADR 0003 y 0004 de la tienda. |
| Cinco ramas en dos horas | Cinco ramas de sesiones de Claude, fusionadas el 18 de diciembre entre las 19:53 y las 21:37. |
| Fotogramas que llegan tarde: 35, 2 y menos de 1 de cada 100; parón de 0,9 s | Relevo de la tienda del 24 de diciembre. Medido en Chrome con la tienda simulada: entre el 7 y el 35 %, entre el 1 y el 2 % y 0,2-0,3 %. Se enseña el peor dato de cada medición, y la pantalla lo dice. |
| La compra que se quedó pendiente el 21 de diciembre | ADR 0024 y documento de pagos de la tienda. |
| Comprar como invitado y los dos fallos graves | ADR 0025 de la tienda. |
| El mapa del código: consultas, tokens y tiempo | ADR 0005 y 0009 del ecosistema de IA de Rubén. |
| Cuatro skills, tres subagentes y dos hooks | Plugin `dev-core` de Rubén. |
| Mensajes de 2025 y de 2026 | Literales, del historial de la tienda. |

La conversación con Claude está resumida, y así se dice en la propia pantalla. Los extractos de las normas son literales.

**Qué se deja fuera a propósito:** nombre y datos del cliente, cuentas y claves, direcciones internas, y enlaces a la tienda y a su repositorio. La tienda está en mantenimiento hasta que tenga catálogo, por eso se enseña con capturas.

## Capturas

- `public/media/projects/loops-grooves/01-portada.webp` es la imagen del mapa de proyectos y de la portada.
- `public/media/projects/loops-grooves/caso/` guarda las demás: una de ordenador y otra de móvil por pantalla. La galería automática ignora esa carpeta.
- Están hechas con la tienda de demostración, con productos y pedidos inventados. No contienen datos reales.

## Comprobado

25 de diciembre de 2026, en Chromium:

- **Tamaños:** 320, 390, 768, 820, 1024, 1366, 1440 y 1920 px, y un móvil tumbado de 844 × 390. Sin desbordamiento horizontal ni letra por debajo de 14 px. Botones de 44 px como mínimo en pantallas táctiles.
- **Accesibilidad:** contraste AA en los 337 textos medidos, recorrido completo con el tabulador en los dos sentidos sin que nada tape el foco, y regreso del foco al cerrar. Con movimiento reducido no hay animaciones ni recorrido automático, también si se activa con la ficha abierta.
- **Recorrido:** se para con la rueda, el dedo, Espacio, las teclas de desplazamiento o el menú, y sigue por el mismo bloque al girar el móvil.
- **Estabilidad:** ningún bloque cambia de altura al usarlo, salvo el panel de normas por debajo de 900 px.
- **Sonido:** solo suena al pulsar, no satura y se corta al cerrar o al salir de su parte.
- **Enlace directo:** llegada, cierre y paso a la portada en los nueve tamaños, y con movimiento reducido en ordenador y móvil. Atrás, adelante, recarga, Escape, varios clics seguidos en «Volver a proyectos», y contacto y menú desde la ficha. Si la presentación o anime.js tardan 8 s o no llegan, siempre hay contenido y se puede volver.
- **Espera con el enlace directo:** 1,2 s en ordenador, sin límite de red, de los que 1 s es la pantalla de carga. En un móvil simulado, con 4G lento y un procesador 4 veces más lento, 3,8 s; la portada tarda 7,3 s.
- **Fluidez**, sobre la compilación de producción:

| | Ordenador | Móvil simulado, procesador 4 veces más lento |
| --- | --- | --- |
| Fotogramas tarde al abrir | 0,8 % la primera vez, casi ninguno después | 1,2 % |
| Fotogramas tarde en el recorrido | 0-0,1 % | 0-0,4 % |
| Peor fotograma al abrir | 71 ms; 150 ms con el equipo recién encendido | 79 ms |

Un fotograma llega tarde si tarda más de 25 ms. Son medidas de laboratorio, con el portátil enchufado y la pantalla a 240 Hz. **Sin probar:** un móvil real, Safari y Firefox.
