import { compose } from "./signal";

/** How a change is made. It starts and ends with Rubén. */
export const takes = [
  {
    id: "decido",
    who: "ruben",
    name: "Decido",
    text: "Qué hace falta y qué se queda fuera.",
  },
  {
    id: "escribo",
    who: "ruben",
    name: "Lo dejo escrito",
    text: "Normas y límites que Claude lee en cada sesión.",
  },
  {
    id: "programa",
    who: "claude",
    name: "Escribe el código",
    text: "A veces en cinco sesiones a la vez, cada una en su rama.",
  },
  {
    id: "prueba",
    who: "claude",
    name: "Lo prueba",
    text: "Tipos, tests y compilación. Si algo falla, otra toma.",
  },
  {
    id: "apruebo",
    who: "ruben",
    name: "Doy el visto bueno",
    text: "Sin él no se publica nada.",
  },
] as const;

export const passes = takes.slice(1).map(({ id }, index) => ({
  from: takes[index].id as string,
  to: id as string,
}));

/** The first take does not pass the tests; the second one does. */
export const score = compose(
  [
    [{ from: "decido", to: "escribo" }],
    [{ from: "escribo", to: "programa" }],
    [{ from: "programa", to: "prueba" }],
    [{ from: "prueba", to: "programa" }],
    [{ from: "programa", to: "prueba" }],
    [{ from: "prueba", to: "apruebo" }],
  ],
  { reading: 760, chord: true },
);
