# Presentación de Loops n’ Grooves

Hecha el 25 de diciembre de 2026 y revisada el 26. Se abre desde el mapa de proyectos con «Ver proyecto» o con su [enlace directo](#enlace-directo). Objetivo: enseñar a quien contrata qué es el proyecto y cómo trabaja Rubén con Claude. Por qué vive dentro de la ficha: [ADR 0002](decisiones/0002-presentacion-propia-dentro-de-la-ficha.md).

## La idea

Rubén pidió explicar el proyecto con grafos que enseñen cómo funciona. La tienda vende música, así que las conexiones son cuerdas: una señal las recorre, las hace vibrar y enciende la pieza a la que llega. Los 176 commits son los surcos del vinilo del final y el borde entre algunas partes. Claude toca; Rubén produce.

| Parte | Qué enseña | Código en `case-studies/loops-grooves/` |
| --- | --- | --- |
| Portada | Qué es la tienda, quién la ha dirigido y nueve pantallas de la tienda y de su panel. | `Opening`, `Screens`, `SliceImage` |
| Cómo funciona | Las seis piezas de la tienda y cuatro historias: una compra, un precio nuevo, una pregunta y una caída. | `SystemMap`, `system.ts` |
| Un pedido | Quién hace cada paso de una compra, cómo se verifica el pago y qué pasa si se pierde el aviso de Stripe. | `OrderPath`, `order-route.ts` |
| El panel | Sus once secciones y qué mueve cada una. | `MixingDesk`, `panel.ts` |
| Con Claude | Cómo se trabaja cada cambio: la arquitectura que decide Rubén, sus normas y skills, el código, los subagentes y el visto bueno. | `WithClaude`, `method.ts` |
| Mis decisiones | Tres decisiones y los créditos, con «Hablemos». | `Decisions`, `Credits`, `history.ts` |

El recorrido automático (`use-presentation.ts` y `tour.ts`) se detiene en cada bloque con `data-tour`: su valor es el tiempo de lectura en milisegundos. Cualquier gesto lo para.

## Los grafos

Los cuatro comparten motor: `signal.ts` calcula las curvas y dónde está cada señal, `Strings` las dibuja y `use-scores.ts` las reproduce. Para cambiar una historia o un texto basta con editar los datos de su parte. Las pruebas avisan si una señal pasa por una cuerda que no existe o si una pieza se queda suelta.

Varias señales pueden salir a la vez: en los datos van juntas, dentro de una lista. Así llega la descarga por la web y por correo, y así se reparte el trabajo entre los subagentes.

Para que no den tirones, sobre todo en pantallas grandes:

- **Pocas curvas por cuerda.** Con más de unas cincuenta, Chrome en Windows deja de dibujarla en la tarjeta gráfica y crea una textura en cada fotograma. Una prueba lo limita a 33.
- **Lo que se mueve en cada fotograma tiene su propia capa** (`will-change`). El halo de una pieza ya está pintado: solo cambian su opacidad y su escala, nunca su sombra.
- **Las cuerdas se dibujan como mucho 120 veces por segundo**, aunque la pantalla admita más.

## Botón «Visitar web»

Está en la barra de arriba de la ficha, junto al logo, y abre la tienda en otra pestaña. Sale en cualquier proyecto que tenga `website` en [`projects.ts`](../portfolio-web/src/data/projects.ts). Por debajo de 520 px de ancho solo se ve la flecha, porque el texto no cabe.

La tienda está en mantenimiento hasta que tenga catálogo, así que hoy el botón enseña ese aviso. **Cuando abra**, hay que quitar la frase del mantenimiento de los créditos (`Credits.tsx`).

## Cómo se mueven los grafos

Decisión de Rubén (27 de diciembre): sin botones de pausar ni repetir. El único control de reproducción es el de la barra de abajo, que mueve la presentación.

- Cada grafo empieza al verse y se para al salir de la pantalla. Al acabar se queda completo unos 2 s, se apaga en 0,4 s y vuelve a empezar.
- «Cómo funciona» y «El panel» pasan solos de una pestaña a otra. Si se elige una, se repite esa.
- En «Un pedido», pulsar un paso lleva a ese paso, y desde ahí el pedido sigue hasta el final.
- Las capturas de la portada pasan solas hasta que se elige una.
- Con movimiento reducido no se mueve nada: cada grafo enseña su estado final.

El motor es `use-scores.ts`; el descanso y el apagado son `REST` y `FADE`.

## Enlace directo

<https://rubypg.github.io/Portfolio-Web/loops-grooves/>

- Abre la presentación sin pasar por la portada ni por el mapa. «Volver a proyectos» lleva al mapa, y desde ahí se sigue viendo el portfolio.
- Hay que copiarlo tal cual. GitHub Pages distingue mayúsculas: en minúsculas da un error 404.
- Después de publicar un cambio, quien ya la había visitado puede ver la versión anterior durante unos 10 minutos. Es la caché de GitHub Pages.
- Al compartirlo enseña título, descripción e imagen. Los textos están en `share`, dentro de [`projects.ts`](../portfolio-web/src/data/projects.ts).
- La imagen es `caso/compartir.jpg`, de 1200 × 630 px: el logo, el titular de la portada y dos capturas. Es una imagen fija; si cambia el titular, hay que rehacerla.

Por qué es una dirección del mismo portfolio: [ADR 0003](decisiones/0003-cada-proyecto-tiene-su-direccion.md).

## De dónde sale cada dato

Regla: no se enseña nada que no se pueda demostrar. Si cambia un dato en el origen, se cambia aquí y en el código.

| Dato | Fuente |
| --- | --- |
| 176 commits y la altura de cada surco | Historial de la tienda del 13 al 24 de diciembre de 2026, sin fusiones ni commits automáticos. Cuantas más líneas cambia un commit, más largo es su surco. |
| «Con Claude Code» | La firma de Claude en los commits de la tienda. |
| Las piezas, sus conexiones y la última copia buena del catálogo | Documento de arquitectura de la tienda, comprobado en su código. |
| Un cambio se ve sin volver a publicar la web | ADR 0004 y 0005 de la tienda. |
| El precio lo pone WordPress, la tarjeta no pasa por la tienda, el aviso va firmado y, si se pierde, WordPress pregunta a Stripe | Documento de pagos y ADR 0024 de la tienda. |
| «Cada pago se verifica en el servidor» | ADR 0024: antes de darlo por pagado se comprueba que el cobro es de ese pedido, que el importe coincide y que no estaba ya pagado. |
| Comprar sin crear una cuenta, y la descarga en la web y por correo a la vez | ADR 0025 de la tienda. |
| Las once secciones del panel y qué mueve cada una | ADR 0006, 0008, 0012, 0013, 0014, 0017, 0020, 0021 y 0022 de la tienda, comprobados en su código. |
| La arquitectura la decide Rubén | ADR 0003 y 0004 de la tienda: la recomendación era otra y Rubén eligió Next.js. |
| Cinco sesiones a la vez, cada una en su rama | Cinco ramas de sesiones de Claude, fusionadas el 18 de diciembre. |
| Normas escritas, pruebas en cada cambio y nada publicado sin el visto bueno de Rubén | Normas de la tienda. |
| Plugin propio de skills, subagentes y hooks | Plugin `dev-core` de Rubén. Sus subagentes son investigador, revisor y verificador, y uno de sus hooks frena las operaciones peligrosas. La tienda tiene además sus propias skills. |
| Publicada el 19 de diciembre | Documento de arquitectura de la tienda. |

«Toma 1» y «Toma 2» son un ejemplo de cómo se repite un cambio cuando algo falla, no un cambio concreto.

**Qué se deja fuera a propósito:** nombre y datos del cliente, cuentas y claves, direcciones internas y el enlace al repositorio de la tienda.

## Capturas

- `public/media/projects/loops-grooves/01-portada.webp` es la imagen del mapa de proyectos y de la portada.
- `public/media/projects/loops-grooves/caso/` guarda las demás: una de ordenador y otra de móvil por pantalla. La galería automática ignora esa carpeta.
- Están hechas con la tienda de demostración, con productos y pedidos inventados. No contienen datos reales.

## Comprobado

26 de diciembre de 2026, en Chromium, sobre la compilación que se publica:

- **Tamaños:** de 320 a 2560 px de ancho, un móvil tumbado de 844 × 390 y 32 ventanas de ordenador, también las de un portátil con la pantalla al 150 %. Sin desbordamiento horizontal ni letra por debajo de 14 px. En pantallas táctiles, los botones miden 44 px de alto como mínimo.
- **En una sola vista:** a partir de 1100 px de ancho, la portada cabe entera desde 520 px de alto y «Un pedido», desde 600.
- **Accesibilidad:** contraste AA en los 359 textos medidos entre ordenador y móvil, y recorrido completo con el tabulador, con el foco siempre a la vista. Cada grafo tiene su explicación escrita al lado, y un lector de pantalla oye también quién hace cada paso y qué mueve cada sección. Con movimiento reducido no hay animaciones ni recorrido automático: cada grafo enseña su estado final.
- **Grafos:** pestañas con flechas, Inicio y Fin; cada paso del pedido y cada sección del panel se pueden elegir. Ningún bloque cambia de altura al usarlo.
- **Repetición de los grafos (27 de diciembre):** los cuatro vuelven a empezar solos, también lo elegido, sin un solo fotograma tarde. En el recorrido automático ninguno se reinicia mientras está a la vista: el de Claude se apaga cuando ya se está yendo.
- **Recorrido automático:** pasa por las seis partes en unos 86 s y se detiene solo al final.
- **Enlace directo:** llegada, cierre, atrás, adelante, recarga, Escape y varios clics seguidos en «Volver a proyectos», en ordenador, en móvil y con movimiento reducido. El 25 se probó además que, si la presentación o anime.js tardan 8 s o no llegan, siempre hay contenido y se puede volver; ese código no ha cambiado.
- **Espera con el enlace directo:** entre 1,1 y 1,3 s en ordenador, sin límite de red, de los que 1 s es la pantalla de carga. En un móvil simulado, con 4G lento y un procesador 4 veces más lento, 3,8 s.
- **Fluidez:**

| | Ordenador, a 1440 y 1920 px | Móvil simulado, procesador 4 veces más lento |
| --- | --- | --- |
| Fotogramas tarde al abrir desde el mapa | 0-0,1 % | 0,4-0,8 % |
| Peor fotograma al abrir desde el mapa | 46 ms | 67 ms |
| Fotogramas tarde en el recorrido | 0 % | 0-0,02 % |
| Peor fotograma en el recorrido | menos de 25 ms | 29 ms |

Un fotograma llega tarde si tarda más de 25 ms. Son medidas de laboratorio, con el portátil enchufado y la pantalla a 240 Hz, y varían según lo ocupado que esté el equipo. Para medir a 1920 px, Chrome tiene que abrirse con una ventana de ese tamaño: simularlo en una más pequeña da un tirón falso de unos 150 ms al moverse justo después de un cambio de pantalla. **Sin probar:** un móvil real, Safari y Firefox.
