import { compose, type Signal } from "./signal";

export interface Take {
  id: string;
  who: "ruben" | "claude";
  name: string;
  text: string;
  /** What it is made of, when it is more than one thing. */
  pieces?: { id: string; name: string }[];
}

/** How a change is made. It starts and ends with Rubén. */
export const takes: Take[] = [
  {
    id: "arquitectura",
    who: "ruben",
    name: "Arquitectura",
    text: "La decido yo antes de empezar: qué piezas hay y cómo se conectan.",
  },
  {
    id: "normas-y-skills",
    who: "ruben",
    name: "Normas y skills",
    text: "Le dejo por escrito mis decisiones, mis métodos y sus límites.",
    pieces: [
      { id: "normas", name: "Normas" },
      { id: "skills", name: "Skills" },
      { id: "hooks", name: "Hooks" },
    ],
  },
  {
    id: "codigo",
    who: "claude",
    name: "Código",
    text: "Lo escribe Claude, a veces en cinco sesiones a la vez.",
  },
  {
    id: "subagentes",
    who: "claude",
    name: "Subagentes",
    text: "Uno investiga, otro revisa y otro prueba. Si algo falla, otra toma.",
    pieces: [
      { id: "investigador", name: "Investigador" },
      { id: "revisor", name: "Revisor" },
      { id: "verificador", name: "Verificador" },
    ],
  },
  {
    id: "visto-bueno",
    who: "ruben",
    name: "Visto bueno",
    text: "Lo doy yo. Sin él no se publica nada.",
  },
];

const nodesOf = ({ id, pieces }: Take) => pieces?.map(({ id }) => id) ?? [id];

/** From one take to the next, everything goes at once. */
const between = (a: Take, b: Take): Signal[] =>
  nodesOf(a).flatMap((from) => nodesOf(b).map((to) => ({ from, to })));

export const passes = takes
  .slice(1)
  .flatMap((take, index) => between(takes[index], take));

const [architecture, rules, code, helpers, approval] = takes;

/** The step in which the first take is sent back. The second one passes. */
export const RETRY = 3;

export const score = compose(
  [
    [between(architecture, rules)],
    [between(rules, code)],
    [between(code, helpers)],
    [{ from: "verificador", to: code.id }],
    [between(code, helpers)],
    [between(helpers, approval)],
  ],
  { reading: 760, chord: true },
);
