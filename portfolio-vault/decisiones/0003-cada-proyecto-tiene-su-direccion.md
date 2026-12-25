---
estado: aceptada
fecha: 2026-12-25
decisores: Rubén (quiere el enlace directo), Claude (forma técnica)
---

# 0003 · Cada proyecto tiene su dirección

## Contexto

La presentación de Loops n’ Grooves ([ADR 0002](0002-presentacion-propia-dentro-de-la-ficha.md)) solo se podía abrir desde el mapa. En un CV o en un mensaje hace falta un enlace que la abra con un clic y que enseñe su título y su imagen al compartirlo. La web es una exportación estática en GitHub Pages.

## Opciones consideradas

1. Un ancla, `#loops-grooves`. Es lo más sencillo, pero las redes no reciben el ancla: al compartir el enlace se vería el título de la portada.
2. Una página aparte con la presentación. Se comparte bien, pero duplica la cabecera, el menú, la apertura y el regreso, y deja al visitante fuera del portfolio.
3. Una ruta por proyecto que abre el mismo portfolio con la ficha ya puesta.

## Decisión

Opción 3. Las direcciones son `/loops-grooves/` y `/sophos/`, y salen de [`projects.ts`](../../portfolio-web/src/data/projects.ts): un proyecto nuevo tiene la suya sin hacer nada más.

- **Un solo portfolio.** Vive en [`(portfolio)/layout.tsx`](../../portfolio-web/src/app/%28portfolio%29/layout.tsx), que Next.js no vuelve a montar al cambiar de dirección. [`[project]/page.tsx`](../../portfolio-web/src/app/%28portfolio%29/%5Bproject%5D/page.tsx) solo pone el título, la descripción y la imagen. Con el portfolio dentro de la página, recargar con la ficha abierta y cerrarla lo arrancaba entero otra vez, con su pantalla de carga.
- **El historial.** [`project-address.ts`](../../portfolio-web/src/lib/project-address.ts) es el único que lee y cambia la dirección de un proyecto. Abrir la ficha desde el mapa añade un paso, así que el botón atrás la cierra. Quien llega por el enlace sale al mapa con «Volver a proyectos».
- **El retrato espera.** Pesa más que todo lo demás junto y en esta entrada no se ve: se pide al cerrar la ficha o al abrir el menú.
- **La dirección pública** se toma de GitHub Pages al desplegar (`SITE_ORIGIN`), así que el dominio propio no exige cambiar el código.

## Consecuencias

- Positivas: con 4G lento y un procesador 4 veces más lento, la presentación se ve en 3,8 s y con 466 KB; la portada tarda 7,3 s y pide 1.207 KB. El JavaScript inicial sube 3 KB, hasta 807 KB (249 KB gzip).
- Negativas o riesgos aceptados: GitHub Pages distingue mayúsculas, así que el enlace en minúsculas da un error 404. Cambiar el `slug` de un proyecto rompe los enlaces ya enviados. `/sophos/` existe con su texto provisional, aunque no se enlaza desde fuera.
- Trabajo derivado: con el dominio `ruben.sepharim.eu`, todavía pendiente, el enlace será más corto y sin mayúsculas.

## Verificación

- `npm test`: `project-address.test.cjs` comprueba el historial; `scene-controller.test.cjs`, la llegada con la ficha abierta y los pasos atrás y adelante; `topography-lifecycle.test.cjs`, que el terreno ya está detrás de la ficha; `share-pictures.test.cjs`, el peso y el tamaño de las imágenes que se comparten.
- `npm run verify:export` exige en cada página sus recursos, `noindex`, su propia dirección y que exista la imagen que se comparte.
- Pruebas en Chromium y límites en [Presentación de Loops n’ Grooves](../presentacion-loops-grooves.md#comprobado).

## Fuentes

- [Layouts de Next.js](https://nextjs.org/docs/app/api-reference/file-conventions/layout): conservan su estado y no se vuelven a dibujar al navegar.
- [`history.pushState` en Next.js](https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api).
- [Acción `configure-pages`](https://github.com/actions/configure-pages/blob/main/action.yml), salida `origin`.
