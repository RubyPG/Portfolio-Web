---
name: pulido-visual
description: Úsala al ajustar diseño, espaciados, tipografía, colores, jerarquía de títulos o responsive del portfolio, o al revisar si una pantalla está bien acabada.
---

# Pulido visual del portfolio

Antes de cambiar nada, leer las decisiones de [base técnica y visual](../../../portfolio-vault/base-tecnica-y-visual.md) y [rendimiento y navegación](../../../portfolio-vault/rendimiento-y-navegacion.md). Las decisiones confirmadas por Rubén (paleta, fuentes, composición de la Hero, escala móvil) no se cambian sin su OK.

## Identidad

- Colores en `src/app/globals.css`: `--paper` Pebble `#e4eae8`, `--ink` Sangria `#7a1229`, `--accent` Jade `#479c73`. No introducir colores nuevos sin motivo.
- Tipos: League Gothic (títulos), Amazed (firma), Nothing You Could Do (manuscrita), sistema para texto. Escala en variables `--text-*`.
- Legibilidad móvil confirmada: lectura 18 px, etiquetas 16–17 px y acciones 18 px hasta 899 px.

## Lista de revisión

1. **Jerarquía:** un solo `h1` por página; `h2` por sección, `h3` dentro. Los textos decorativos partidos van con `aria-hidden` y un encabezado real accesible.
2. **Espaciado:** usar `clamp()` y las variables existentes; mismo ritmo vertical entre secciones equivalentes. Evitar valores sueltos repetidos: extraer a variable si aparece 3+ veces.
3. **Consistencia:** mismos estilos de botón, enlace, foco y estado deshabilitado en todas las secciones.
4. **Contraste:** WCAG AA (4,5:1 texto, 3:1 texto grande y controles). Sangria sobre Pebble cumple; comprobar Jade sobre Pebble en texto pequeño.
5. **Foco visible** en todos los controles, también sobre fondos de color.
6. **Responsive:** sin desbordamiento horizontal de 320 a 1440 px, en vertical y horizontal; objetivos táctiles de 44 px.
7. **Movimiento:** cualquier animación nueva sigue la skill `animejs-portfolio`.

## Comprobar

Capturas a 320, 390, 768, 1024 y 1440 px con la skill `prueba-navegador`, antes y después del cambio, y mirarlas. Ejecutar `npm run lint` y `npm run format:check`. Describir solo lo comprobado.
