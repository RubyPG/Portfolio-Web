---
name: animejs-portfolio
description: Úsala antes de crear, cambiar o depurar cualquier animación del portfolio (Hero, escenas, menú, ficha, transiciones, scroll). Anime.js v4 es la única librería; explica el cargador dinámico, patrones, limpieza y movimiento reducido.
---

# Animaciones con anime.js en el portfolio

Anime.js v4 es la **única** librería de animación ([ADR 0001](../../../portfolio-vault/decisiones/0001-anime-js-unica-libreria-de-animacion.md)). No añadir GSAP, Motion ni otra librería. CSS solo para transiciones sencillas de hover/estado.

## Cargar anime.js

- Nunca `import … from "animejs"` en un componente: engordaría el JS inicial.
- Todo entra por `src/lib/motion.ts`:
  - `loadMotion()` → promesa compartida del chunk (`src/lib/motion-kit.ts`).
  - `loadedMotion()` → el kit si ya llegó (el cargador inicial lo precarga), para arrancar escenas en el mismo frame sin parpadeo.
- Si necesitas otra función de anime.js, re-expórtala en `motion-kit.ts`.
- Patrón en efectos: `const kit = loadedMotion(); if (kit) start(kit); else void loadMotion().then(start, () => {});` y comprobar `disposed` antes de arrancar.
- Si el chunk llega tarde y el contenido ya es visible, no ocultarlo para reproducir una entrada.

## Patrones del proyecto

- **Valores numéricos + pintado propio.** Animar objetos de estado (`{ x: 100 }`) y escribir CSS en una función `paint`/`render`. Así el controlador es puro y se prueba en Node con anime.js real.
- **Timelines:** `createTimeline({ autoplay: false, onRender: paint, onComplete })`, `.add(target, params, posiciónEnMs)`. Usar `onRender`, no `onUpdate`: `onUpdate` se ejecuta antes de que los hijos escriban sus valores.
- **Escenas reversibles:** `createSceneClock` (`src/lib/scene-clock.ts`) con `play()`, `reverse()`, `playTo()`, `progress(v, mute)`. La pose se calcula con una función pura del progreso (ver `project-detail-motion.ts`).
- **Interrupciones:** cancelar la animación anterior (`cancel()`) y construir la nueva desde los valores actuales.
- **Limpieza:** revertir timelines (`revert()`) o restaurar los estilos en línea originales al desmontar (`createStyleWriter`).
- Unidades en milisegundos. Curvas: `outQuad`/`outCubic`/`outQuart`/`outQuint`, `in…`, `inOut…` (equivalen a GSAP power1–4).
- Animar solo `transform` y `opacity` salvo necesidad; leer el layout una vez por cambio de tamaño, nunca en cada frame.

## Movimiento reducido y foco

- Leer `matchMedia("(prefers-reduced-motion: reduce)")` y escuchar `change`.
- Con movimiento reducido: saltar a la pose final, mantener el reloj sincronizado (`clock.progress(target, true)`) y llamar a los mismos callbacks de fin.
- El foco se mueve al terminar (`onComplete`/`onEntered`), nunca antes; al cerrar, devolverlo al control que abrió. No dejar el elemento enfocado oculto ni `inert`.

## Comprobar

1. `npm run typecheck`, `npm run lint`, `npm test` desde `portfolio-web/`. Las pruebas de controladores cargan el código con anime.js real y avanzan con `timeline.pause().seek(t, false)`.
2. `npm run build` y medir el JS inicial (skill `prueba-navegador`): anime.js debe seguir fuera del chunk inicial.
3. Probar en navegador con y sin movimiento reducido.
