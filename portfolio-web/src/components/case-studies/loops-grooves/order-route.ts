import type { Signal } from "./signal";

/** The route of an order, as recorded in the shop's payment decision. */
export const stations = [
  { id: "browser", name: "Navegador", icon: null },
  { id: "nextjs", name: "Next.js", icon: "nextjs" },
  { id: "wordpress", name: "WordPress", icon: "wordpress" },
  { id: "stripe", name: "Stripe", icon: "stripe" },
] as const;

type StationId = (typeof stations)[number]["id"];

/** What travels, or what changes when it stays in place. */
export interface Leg extends Signal {
  from: StationId;
  to: StationId;
  label: string;
}

export interface Ticket {
  price: string | null;
  status: "Sin crear" | "Pendiente" | "Pagado" | "Entregado";
}

export interface RouteStep {
  text: string;
  legs: Leg[];
  ticket: Ticket;
}

const PRICE = "24,99 €";

/** Six steps; without Stripe's notice, WordPress asks and the order goes on. */
export function buildRoute(noticeLost: boolean): RouteStep[] {
  return [
    {
      text: "El navegador dice qué quiere. El precio, ni lo menciona.",
      legs: [{ from: "browser", to: "nextjs", label: "Quiero este pack" }],
      ticket: { price: null, status: "Sin crear" },
    },
    {
      text: "Next.js lo lleva a WordPress, con las claves a salvo.",
      legs: [{ from: "nextjs", to: "wordpress", label: "Pedido" }],
      ticket: { price: null, status: "Sin crear" },
    },
    {
      text: "WordPress crea el pedido y le pone su precio.",
      legs: [{ from: "wordpress", to: "wordpress", label: PRICE }],
      ticket: { price: PRICE, status: "Pendiente" },
    },
    {
      text: "Stripe cobra ahí mismo. La tarjeta no pasa por la tienda.",
      legs: [{ from: "browser", to: "stripe", label: "Tarjeta" }],
      ticket: { price: PRICE, status: "Pendiente" },
    },
    noticeLost
      ? {
          text: "El aviso se pierde. WordPress pregunta y Stripe contesta.",
          legs: [
            { from: "stripe", to: "wordpress", label: "Cobrado", lost: true },
            { from: "wordpress", to: "stripe", label: "¿Está cobrado?" },
            { from: "stripe", to: "wordpress", label: "Sí" },
          ],
          ticket: { price: PRICE, status: "Pagado" },
        }
      : {
          text: "Stripe avisa con un mensaje firmado: está pagado.",
          legs: [{ from: "stripe", to: "wordpress", label: "Cobrado" }],
          ticket: { price: PRICE, status: "Pagado" },
        },
    {
      text: "Descarga al momento, y un correo en su idioma.",
      legs: [{ from: "wordpress", to: "browser", label: "Descarga" }],
      ticket: { price: PRICE, status: "Entregado" },
    },
  ];
}
