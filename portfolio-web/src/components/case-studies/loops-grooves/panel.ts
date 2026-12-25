import type { Score } from "./signal";

/** The sections of the shop's own panel, and what each one moves. */
export interface Channel {
  id: string;
  name: string;
  text: string;
  moves: OutputId[];
  /** It does not change the shop: it listens to it. */
  listens?: true;
}

export type OutputId =
  | "catalogo"
  | "portada"
  | "carrito"
  | "cobros"
  | "descargas"
  | "correos"
  | "anuncios"
  | "equipo";

export const outputs: { id: OutputId; name: string }[] = [
  { id: "catalogo", name: "Catálogo" },
  { id: "portada", name: "Portada" },
  { id: "carrito", name: "Carrito" },
  { id: "cobros", name: "Cobros" },
  { id: "descargas", name: "Descargas" },
  { id: "correos", name: "Correos" },
  { id: "anuncios", name: "Anuncios" },
  { id: "equipo", name: "Equipo" },
];

/** In the order that crosses the fewest cables. */
export const channels: Channel[] = [
  {
    id: "productos",
    name: "Productos",
    text: "Se sube la música, se pone el precio y sale a la venta. La licencia entra sola en el zip.",
    moves: ["catalogo", "descargas"],
  },
  {
    id: "banners",
    name: "Banners",
    text: "La portada se cambia viendo cómo queda, en cada idioma.",
    moves: ["portada"],
  },
  {
    id: "cupones",
    name: "Cupones",
    text: "Porcentaje o importe fijo, con fecha de fin y límite de usos.",
    moves: ["carrito"],
  },
  {
    id: "ajustes",
    name: "Ajustes",
    text: "Los impuestos y lo que dice cada correo de la tienda.",
    moves: ["carrito", "correos"],
  },
  {
    id: "estadisticas",
    name: "Estadísticas",
    text: "Qué se vende, por qué canal llega y en qué idioma.",
    moves: ["cobros"],
    listens: true,
  },
  {
    id: "pedidos",
    name: "Pedidos",
    text: "Devolver el dinero, reenviar el correo o dar más descargas, desde la misma ficha.",
    moves: ["cobros", "descargas", "correos"],
  },
  {
    id: "tickets",
    name: "Tickets",
    text: "Las dudas se contestan aquí y llegan por correo, en el idioma de quien pregunta.",
    moves: ["correos"],
  },
  {
    id: "newsletter",
    name: "Newsletter",
    text: "Se prepara, se prueba y se programa. Solo llega a quien confirmó su alta.",
    moves: ["correos"],
  },
  {
    id: "campanas",
    name: "Campañas",
    text: "Cuánto gasta y cuánto vende cada campaña de Meta. La que no funciona se para desde aquí.",
    moves: ["anuncios"],
  },
  {
    id: "notas",
    name: "Notas",
    text: "Las tareas del equipo, con menciones y avisos.",
    moves: ["equipo"],
  },
  {
    id: "usuarios",
    name: "Usuarios",
    text: "Clientes por un lado y equipo por otro, con dos niveles de permiso.",
    moves: ["equipo"],
  },
];

const listed = new Intl.ListFormat("es");

/** What the cables show, for whoever cannot see them. */
export const inWords = ({ moves, listens }: Channel) => {
  const names = moves.map(
    (move) => outputs.find(({ id }) => id === move)!.name,
  );
  return `${listens ? "Escucha" : "Mueve"}: ${listed.format(names)}.`;
};

export const cables = channels.flatMap(({ id, moves }) =>
  moves.map((output) => ({ from: id, to: output as string })),
);

const LEAD = 240;
const CROSSING = 640;
const READING = 2400;

/** Everything a section moves, it moves at once, like a chord. */
export const scores: Score[] = channels.map(({ id, moves, listens }) => ({
  beats: moves.map((output, index) => {
    const start = LEAD + index * 110;
    return {
      from: listens ? output : id,
      to: listens ? id : output,
      step: 0,
      start,
      end: start + CROSSING,
    };
  }),
  duration: LEAD + CROSSING + READING,
}));
