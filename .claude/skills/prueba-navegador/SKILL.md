---
name: prueba-navegador
description: Úsala para probar el portfolio en un navegador real (Playwright/Chromium), medir el JS inicial y Core Web Vitals, o antes de afirmar que un cambio visual, de animación o de accesibilidad funciona.
---

# Prueba en navegador y medición

Todo desde `portfolio-web/`, con la build de producción (no `npm run dev`).

## 1. Servir

```bash
npm run build
npx next start -p 3100   # en segundo plano
```

Si el puerto ya está ocupado por un servidor anterior, detener solo ese proceso: un servidor viejo sirve chunks antiguos y da errores 500.

## 2. Medir el JS inicial

Sumar los scripts que referencia `.next/server/app/index.html`, en bruto y con `gzip -9`. Anime.js no debe aparecer en ellos (buscar `inOutElastic` en los chunks para localizarlo). Comparar siempre con la medida anterior documentada en `portfolio-vault/rendimiento-y-navegacion.md`.

## 3. Recorrido con Playwright

`require("playwright")` ya funciona en la sesión en la nube; no reinstalar navegadores. Esperar a que desaparezca `[data-portfolio-loader]`. Comprobar en escritorio (1440×900), móvil (390×844, `isMobile`, `hasTouch`) y `reducedMotion: "reduce"`:

- Menú: abrir con teclado, foco en el primer enlace, Escape, foco de vuelta en «Abrir menú», salto a «Proyectos».
- Proyecto: elegir, «Ver proyecto», foco en el título de la ficha, Escape, foco en «Ver proyecto» y estilos de las esquinas restaurados.
- Sin errores en consola ni `pageerror`.
- Capturas a `deviceScaleFactor: 1` para revisarlas; a 2 si se van a enseñar.

## 4. Core Web Vitals de laboratorio

Lighthouse (paquete npm `lighthouse`) con `CHROME_PATH=/opt/pw-browsers/chromium`, `--chrome-flags="--headless=new --no-sandbox"`, solo rendimiento, 3 ejecuciones en móvil y 3 con `--preset=desktop`. Dar la mediana de puntuación, LCP, TBT y CLS, y el elemento LCP. Son datos de laboratorio, no de campo: decirlo.

## 5. Informar

Cifras reales antes/después, comandos ejecutados y lo que no se pudo comprobar.
