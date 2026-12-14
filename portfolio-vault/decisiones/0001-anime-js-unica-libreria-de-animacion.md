---
estado: aceptada
fecha: 2026-12-14
decisores: Rubén (RubyPG)
---

# 0001 · Anime.js como única librería de animación

## Contexto

Anime.js v4 ya movía la entrada de la Hero, las transiciones entre escenas y la selección de proyectos desde el 31 de octubre de 2026. GSAP y `@gsap/react` solo seguían en dos componentes heredados: el menú (`StaggeredMenu`) y la ficha de proyecto (`ProjectDetail`). Ambas librerías viajaban juntas en el JavaScript inicial. Rubén pidió el 13 de diciembre de 2026 dejar una sola librería, como en Sophos, y cargarla solo donde haga falta.

## Opciones consideradas

1. Mantener las dos librerías.
2. Migrar todo a GSAP.
3. Migrar el menú y la ficha a Anime.js y retirar GSAP.

## Decisión

Opción 3. Anime.js ya era el motor de casi todo el recorrido y cubre timelines, escalonados, reversa y valores sobre objetos. Todo el código de animación entra por `src/lib/motion.ts` (`loadMotion()` / `loadedMotion()`), que importa de forma dinámica `src/lib/motion-kit.ts`. La carga inicial lo precarga mientras se muestra el cargador, así que las escenas arrancan sin saltos.

- Menú: `staggered-menu-controller.ts`, timelines de Anime.js sobre valores numéricos y `onRender` para escribir CSS. Mismos tiempos y curvas (power3/power4 de GSAP → `outQuart`/`outQuint`).
- Ficha: `project-detail-motion.ts` calcula la pose para cada progreso con los mismos segmentos; `createSceneClock` (Anime.js) controla la ida y la vuelta.

## Consecuencias

- Positivas: JS inicial de 908.181 a 801.372 bytes (gzip 286.916 → 245.779), medido sobre la build de producción. Anime.js y los ayudantes de escena van en un chunk diferido de 38.942 bytes (15.034 gzip). Una sola API y un solo patrón de pruebas.
- Negativas o riesgos aceptados: si el chunk diferido falla, el recorrido queda en flujo nativo y el menú no se abre hasta recargar.
- Trabajo derivado: no añadir GSAP de nuevo. «GSAP» sigue en *Mi stack* porque es experiencia de Rubén, no una dependencia.

## Verificación

- `package.json` sin `gsap` ni `@gsap/react`; `tests/menu-lifecycle.test.cjs` lo comprueba.
- `npm test`, `npm run typecheck`, `npm run lint` y `npm run build` correctos.
- Prueba en Chromium: menú y ficha con teclado, Escape, retorno de foco y movimiento reducido.

## Fuentes

- Tipos de anime.js 4.5.0 instalados: `node_modules/animejs/dist/modules/timeline/timeline.d.ts` (`createTimeline`, `add`, `onRender`). En los tests reales del repositorio, `onRender` de la timeline se ejecuta después de que los hijos escriben sus valores y `onUpdate` antes.
- [Documentación de anime.js](https://animejs.com/documentation/) y [guía de carga diferida de Next.js](https://nextjs.org/docs/app/guides/lazy-loading): no se pudieron consultar desde la sesión (red restringida); revisar al retomar.
