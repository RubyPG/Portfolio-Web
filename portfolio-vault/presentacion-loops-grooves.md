# Presentación de Loops n’ Grooves

Hecha el 25 de diciembre de 2026. Se abre desde el mapa de proyectos con «Ver proyecto» o con su [enlace directo](#enlace-directo). Objetivo: enseñar a quien contrata qué es el proyecto y cómo trabaja Rubén con Claude. Por qué vive dentro de la ficha: [ADR 0002](decisiones/0002-presentacion-propia-dentro-de-la-ficha.md).

## La idea

Rubén pidió explicar el proyecto con grafos que enseñen cómo funciona. La tienda vende música, así que las conexiones son cuerdas: una señal las recorre, las hace vibrar y enciende la pieza a la que llega. Los 176 commits son la onda de la portada y los surcos del vinilo del final. Claude toca; Rubén produce.

| Parte | Qué enseña | Código en `case-studies/loops-grooves/` |
| --- | --- | --- |
| Portada | Qué es la tienda y quién la ha dirigido. Cada barra de la onda es un commit. | `Opening`, `CommitWave`, `history.ts` |
| Producto | Nueve pantallas de la tienda y de su panel. | `Product`, `SliceImage` |
| Cómo funciona | Las seis piezas de la tienda y cuatro historias: una compra, un precio nuevo, una pregunta y una caída. | `SystemMap`, `system.ts` |
| Un pedido | Quién hace cada paso de una compra, y qué pasa si se pierde el aviso de Stripe. | `OrderPath`, `order-route.ts` |
| El panel | Sus once secciones y qué mueve cada una. | `MixingDesk`, `panel.ts` |
| Con Claude | Qué hace Rubén y qué hace Claude en cada cambio. | `WithClaude`, `method.ts` |
| Mis decisiones | Tres decisiones y los créditos, con «Hablemos». | `Decisions`, `Credits` |

El recorrido automático (`use-presentation.ts` y `tour.ts`) se detiene en cada bloque con `data-tour`: su valor es el tiempo de lectura en milisegundos. Cualquier gesto lo para.

## Los grafos

Los cuatro comparten motor: `signal.ts` calcula las curvas y dónde está cada señal, `Strings` las dibuja y `use-scores.ts` las reproduce. Para cambiar una historia o un texto basta con editar los datos de su parte. Las pruebas avisan si una señal pasa por una cuerda que no existe o si una pieza se queda suelta.

Para que no den tirones, sobre todo en pantallas grandes:

- **Pocas curvas por cuerda.** Con más de unas cincuenta, Chrome en Windows deja de dibujarla en la tarjeta gráfica y crea una textura en cada fotograma. Una prueba lo limita a 33.
- **Lo que se mueve en cada fotograma tiene su propia capa** (`will-change`). El halo de una pieza ya está pintado: solo cambian su opacidad y su escala, nunca su sombra.
- **Las cuerdas se dibujan como mucho 120 veces por segundo**, aunque la pantalla admita más.

## Enlace directo

<https://rubypg.github.io/Portfolio-Web/loops-grooves/>

- Abre la presentación sin pasar por la portada ni por el mapa. «Volver a proyectos» lleva al mapa, y desde ahí se sigue viendo el portfolio.
- Hay que copiarlo tal cual. GitHub Pages distingue mayúsculas: en minúsculas da un error 404.
- Después de publicar un cambio, quien ya la había visitado puede ver la versión anterior durante unos 10 minutos. Es la caché de GitHub Pages.
- Al compartirlo enseña título, descripción e imagen. Los textos están en `share`, dentro de [`projects.ts`](../portfolio-web/src/data/projects.ts).
- La imagen es `caso/compartir.jpg`, de 1200 × 630 px: el logo, el titular, dos capturas y la onda de los 176 commits. Es una imagen fija; si cambia uno de esos datos, hay que rehacerla.

Por qué es una dirección del mismo portfolio: [ADR 0003](decisiones/0003-cada-proyecto-tiene-su-direccion.md).

## De dónde sale cada dato

Regla: no se enseña nada que no se pueda demostrar. Si cambia un dato en el origen, se cambia aquí y en el código.

| Dato | Fuente |
| --- | --- |
| 176 commits y la altura de cada barra | Historial de la tienda del 13 al 24 de diciembre de 2026, sin fusiones ni commits automáticos. Cuantas más líneas cambia un commit, más alta es su barra. |
| «Rehecha en 12 días» | Del 13 al 24 de diciembre. Hubo commits en nueve de esos días. La primera versión, en Astro, empezó en noviembre de 2025. |
| «Con Claude Code» | La firma de Claude en los commits de la tienda. |
| Las piezas, sus conexiones y la última copia buena del catálogo | Documento de arquitectura de la tienda, comprobado en su código. |
| Un cambio se ve sin volver a publicar la web | ADR 0004 y 0005 de la tienda. |
| El precio lo pone WordPress, la tarjeta no pasa por la tienda, el aviso va firmado y, si se pierde, WordPress pregunta a Stripe | Documento de pagos y ADR 0024 de la tienda. |
| Comprar sin crear una cuenta | ADR 0025 de la tienda. |
| Las once secciones del panel y qué mueve cada una | ADR 0006, 0008, 0012, 0013, 0014, 0017, 0020, 0021 y 0022 de la tienda, comprobados en su código. |
| Cinco sesiones a la vez, cada una en su rama | Cinco ramas de sesiones de Claude, fusionadas el 18 de diciembre. |
| Normas escritas, pruebas en cada cambio y nada publicado sin el visto bueno de Rubén | Normas de la tienda. |
| Plugin propio de skills, subagentes y hooks | Plugin `dev-core` de Rubén. |
| Publicada el 19 de diciembre | Documento de arquitectura de la tienda. |

«Toma 1» y «Toma 2» son un ejemplo de cómo se repite un cambio cuando algo falla, no un cambio concreto.

**Qué se deja fuera a propósito:** nombre y datos del cliente, cuentas y claves, direcciones internas, y enlaces a la tienda y a su repositorio. La tienda está en mantenimiento hasta que tenga catálogo, por eso se enseña con capturas.

## Capturas

- `public/media/projects/loops-grooves/01-portada.webp` es la imagen del mapa de proyectos y de la portada.
- `public/media/projects/loops-grooves/caso/` guarda las demás: una de ordenador y otra de móvil por pantalla. La galería automática ignora esa carpeta.
- Están hechas con la tienda de demostración, con productos y pedidos inventados. No contienen datos reales.

## Comprobado

25 de diciembre de 2026, en Chromium, sobre la compilación que se publica:

- **Tamaños:** 320, 360, 390, 768, 820, 1024, 1366, 1440 y 1920 px, y un móvil tumbado de 844 × 390. Sin desbordamiento horizontal ni letra por debajo de 14 px. Botones de 44 px como mínimo en pantallas táctiles.
- **Accesibilidad:** contraste AA en los 336 textos medidos y recorrido completo con el tabulador, con el foco siempre a la vista. Cada grafo tiene su explicación escrita al lado, y un lector de pantalla oye también quién hace cada paso y qué mueve cada sección. Con movimiento reducido no hay animaciones ni recorrido automático: cada grafo enseña su estado final.
- **Grafos:** pestañas con flechas, Inicio y Fin; pausa y continuación; cada paso del pedido y cada sección del panel se pueden elegir. Ningún bloque cambia de altura al usarlo.
- **Enlace directo:** llegada, cierre, atrás, adelante, recarga, Escape y varios clics seguidos en «Volver a proyectos», en ordenador y móvil. Si la presentación o anime.js tardan 8 s o no llegan, siempre hay contenido y se puede volver.
- **Espera con el enlace directo:** 1,2 s en ordenador, sin límite de red, de los que 1 s es la pantalla de carga. En un móvil simulado, con 4G lento y un procesador 4 veces más lento, 3,8 s.
- **Fluidez:**

| | Ordenador, a 1440 y 1920 px | Móvil simulado, procesador 4 veces más lento |
| --- | --- | --- |
| Fotogramas tarde al abrir desde el mapa | 0-0,5 % | 1,5-1,9 % |
| Peor fotograma al abrir desde el mapa | 50 ms | 208 ms |
| Fotogramas tarde en el recorrido | 0-0,02 % | 0-0,8 %; 1,7 % en la peor pasada |
| Peor fotograma en el recorrido | 42 ms | 55 ms |

Un fotograma llega tarde si tarda más de 25 ms. Son medidas de laboratorio, con el portátil enchufado y la pantalla a 240 Hz, y varían según lo ocupado que esté el equipo. **Sin probar:** un móvil real, Safari y Firefox.
