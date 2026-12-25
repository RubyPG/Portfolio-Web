/** The route of an order, as recorded in the shop's payment decision. */

export const stations = [
  { id: "browser", name: "Navegador", icon: null },
  { id: "nextjs", name: "Next.js", icon: "nextjs" },
  { id: "wordpress", name: "WordPress", icon: "wordpress" },
  { id: "stripe", name: "Stripe", icon: "stripe" },
] as const;

const BROWSER = 0;
const NEXT = 1;
const WORDPRESS = 2;
const STRIPE = 3;

export interface Leg {
  from: number;
  to: number;
  /** What travels, or what changes when it stays in place. */
  label: string;
  /** Passes over the stations in between instead of through them. */
  over?: boolean;
  /** The message never arrives. */
  lost?: boolean;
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
      legs: [{ from: BROWSER, to: NEXT, label: "Quiero este pack" }],
      ticket: { price: null, status: "Sin crear" },
    },
    {
      text: "Next.js habla con WordPress. Las claves secretas no llegan nunca al navegador.",
      legs: [{ from: NEXT, to: WORDPRESS, label: "Pedido" }],
      ticket: { price: null, status: "Sin crear" },
    },
    {
      text: "WordPress crea el pedido y le pone el precio de su base de datos.",
      legs: [{ from: WORDPRESS, to: WORDPRESS, label: PRICE }],
      ticket: { price: PRICE, status: "Pendiente" },
    },
    {
      text: "Stripe cobra sin salir de la web. La tarjeta no toca nuestros servidores.",
      legs: [{ from: BROWSER, to: STRIPE, label: "Tarjeta", over: true }],
      ticket: { price: PRICE, status: "Pendiente" },
    },
    noticeLost
      ? {
          text: "El aviso se pierde. WordPress pregunta a Stripe mientras el comprador espera.",
          legs: [
            { from: STRIPE, to: WORDPRESS, label: "Cobrado", lost: true },
            { from: WORDPRESS, to: STRIPE, label: "¿Está cobrado?" },
            { from: STRIPE, to: WORDPRESS, label: "Sí" },
          ],
          ticket: { price: PRICE, status: "Pagado" },
        }
      : {
          text: "Stripe avisa con un mensaje firmado, y el pedido queda pagado.",
          legs: [{ from: STRIPE, to: WORDPRESS, label: "Cobrado" }],
          ticket: { price: PRICE, status: "Pagado" },
        },
    {
      text: "Descarga al momento y correo en el idioma de la compra. La licencia va dentro del zip.",
      legs: [{ from: WORDPRESS, to: BROWSER, label: "Descarga", over: true }],
      ticket: { price: PRICE, status: "Entregado" },
    },
  ];
}
