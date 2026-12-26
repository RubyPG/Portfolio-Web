import { compose, type Signal } from "./signal";

/**
 * How the shop works, as recorded in its architecture notes and decisions.
 * Four pieces close a loop; the other two are plugged into it.
 */
export type NodeId = "client" | "web" | "store" | "mail" | "team" | "pay";

export interface SystemNode {
  id: NodeId;
  name: string;
  made?: string;
  /** One of the logos in `icons/stack`; the others have their own drawing. */
  logo?: string;
  person?: true;
  /** Centre on a square map, in hundredths of its side. */
  x: number;
  y: number;
}

export const nodes: SystemNode[] = [
  { id: "client", name: "Cliente", person: true, x: 16, y: 50 },
  { id: "web", name: "Web", made: "Next.js", logo: "nextjs", x: 50, y: 16 },
  {
    id: "store",
    name: "Almacén",
    made: "WordPress",
    logo: "wordpress",
    x: 84,
    y: 50,
  },
  { id: "mail", name: "Correo", x: 50, y: 84 },
  { id: "team", name: "Equipo", person: true, x: 12, y: 12 },
  { id: "pay", name: "Pago", made: "Stripe", logo: "stripe", x: 88, y: 88 },
];

/** Every way a signal can go. The first four are the loop. */
export const connections: { from: NodeId; to: NodeId }[] = [
  { from: "client", to: "web" },
  { from: "web", to: "store" },
  { from: "store", to: "mail" },
  { from: "mail", to: "client" },
  { from: "team", to: "web" },
  { from: "store", to: "pay" },
];

interface SystemSignal extends Signal {
  from: NodeId;
  to: NodeId;
  label: string;
}

export interface Story {
  id: string;
  name: string;
  steps: { text: string; signals: (SystemSignal | SystemSignal[])[] }[];
  /** It goes all the way round: the whole loop sounds at the end. */
  closes?: true;
  /** A piece that does not answer, until the step that brings it back. */
  outage?: { node: NodeId; until: number };
}

/** A signal that goes from node to node, saying the same all the way. */
const send = (label: string, ...route: NodeId[]): SystemSignal[] =>
  route.slice(1).map((to, index) => ({ from: route[index], to, label }));

/** Several routes at once: their first signals leave together, and so on. */
const together = (...routes: SystemSignal[][]) =>
  routes[0].map((_, leg) => routes.map((route) => route[leg]));

export const stories: Story[] = [
  {
    id: "compra",
    name: "Una compra",
    steps: [
      {
        text: "Escucha, elige y paga sin salir de la web.",
        signals: send("Quiero este", "client", "web"),
      },
      {
        text: "WordPress crea el pedido y Stripe lo cobra.",
        signals: [
          ...send("Pedido", "web", "store"),
          ...send("24,99 €", "store", "pay"),
          ...send("Cobrado", "pay", "store"),
        ],
      },
      {
        text: "Lo descarga en la web y, a la vez, le llega por correo.",
        signals: together(
          send("Descarga", "store", "web", "client"),
          send("Descarga", "store", "mail", "client"),
        ),
      },
    ],
    closes: true,
  },
  {
    id: "precio",
    name: "Un precio nuevo",
    steps: [
      {
        text: "El equipo lo cambia en el panel, sin tocar código.",
        signals: send("19,99 €", "team", "web"),
      },
      {
        text: "WordPress comprueba que tiene permiso y lo guarda.",
        signals: send("19,99 €", "web", "store"),
      },
      {
        text: "La siguiente visita ya lo ve. No hay que volver a publicar la web.",
        signals: send("19,99 €", "store", "web", "client"),
      },
    ],
  },
  {
    id: "pregunta",
    name: "Una pregunta",
    steps: [
      {
        text: "Un cliente escribe y se abre un ticket.",
        signals: send("Pregunta", "client", "web", "store"),
      },
      {
        text: "Al equipo le sale un aviso en el panel.",
        signals: send("Aviso", "store", "web", "team"),
      },
      {
        text: "Contesta ahí mismo. Al cliente le llega por correo, en su idioma.",
        signals: send("Respuesta", "team", "web", "store", "mail", "client"),
      },
    ],
  },
  {
    id: "caida",
    name: "Una caída",
    steps: [
      {
        text: "WordPress deja de contestar.",
        signals: [{ from: "web", to: "store", label: "¿Hola?", lost: true }],
      },
      {
        text: "El catálogo se sigue viendo: la web guarda la última copia buena.",
        signals: send("Catálogo", "client", "web", "client"),
      },
      {
        text: "Cuando vuelve, la web se pone al día sola.",
        signals: send("Al día", "web", "store", "web"),
      },
    ],
    outage: { node: "store", until: 2 },
  },
];

export const scores = stories.map(({ steps, closes }) =>
  compose(
    steps.map(({ signals }) => signals),
    { chord: closes },
  ),
);
