---
estado: aceptada
fecha: 2026-12-25
decisores: Rubén (la presentación y su objetivo), Claude (forma técnica)
---

# 0002 · Presentación propia dentro de la ficha

## Contexto

Desde el 4 de noviembre de 2026 todos los proyectos comparten una ficha con galería, descripción, rol y tecnologías. El 25 de diciembre Rubén pidió llenar la de Loops n’ Grooves, que seguía vacía, con una presentación animada: tiene que servir para que le contraten y enseñar cómo trabaja con Claude. Eso no cabe en la ficha común, que Sophos todavía usa.

## Opciones consideradas

1. Ampliar la ficha común con más apartados.
2. Una página aparte para cada proyecto, con su propia dirección.
3. Una presentación propia dentro de la misma ficha, con su código en un archivo aparte.

## Decisión

Opción 3. Conserva la apertura y el regreso al mapa, ya aprobados, y la web no descarga la presentación hasta que alguien elige el proyecto.

- [`case-studies/index.ts`](../../portfolio-web/src/components/case-studies/index.ts) dice qué proyecto tiene presentación. Los demás usan la ficha común.
- El código se pide al elegir el proyecto en el mapa; las imágenes, al montar la presentación, cuando la ficha ha terminado de abrirse. Si el código no se puede descargar, se muestra el resumen del proyecto.
- Sin librerías nuevas: anime.js entra por `src/lib/motion.ts` ([ADR 0001](0001-anime-js-unica-libreria-de-animacion.md)), la música se genera con Web Audio y las gráficas son CSS, SVG y canvas.

## Consecuencias

- Positivas: el JavaScript inicial queda en 804 KB (248 KB gzip); el 14 de diciembre eran 801 KB (246 KB). La presentación son 71 KB (25 KB gzip) que se descargan aparte. Sophos puede tener la suya sin tocar la ficha.
- Negativas o riesgos aceptados: no tiene dirección propia, así que no se puede enlazar directamente desde un CV (resuelto el mismo día en el [ADR 0003](0003-cada-proyecto-tiene-su-direccion.md)). Next.js adelanta sus estilos a la carga inicial (9 KB gzip).
- Trabajo derivado: un enlace que abra la presentación directamente. Hecho en el [ADR 0003](0003-cada-proyecto-tiene-su-direccion.md).

## Nota posterior · 25 de diciembre de 2026

La decisión no cambia, pero sí el contenido: la presentación se explica ahora con [grafos animados](../presentacion-loops-grooves.md#los-grafos). Ya no genera música ni usa Web Audio. Son 53 KB (19 KB gzip) aparte, y sus pruebas comprueban también los grafos.

## Verificación

- `npm test`: `tests/loops-case.test.cjs` comprueba los datos, la música, el recorrido y el camino del pedido.
- `npm run typecheck`, `npm run lint` y la exportación estática con `npm run verify:export`, correctos. El HTML inicial no pide ni anime.js ni la presentación.
- Pruebas en Chromium, medidas y límites en [Presentación de Loops n’ Grooves](../presentacion-loops-grooves.md#comprobado).

## Fuentes

- Repositorio de este portfolio: `ProjectDetail.tsx`, `ProjectShowcase.tsx` y la compilación del 25 de diciembre de 2026.
- [Carga diferida en Next.js](https://nextjs.org/docs/app/guides/lazy-loading).
