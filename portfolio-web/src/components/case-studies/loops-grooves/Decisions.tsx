"use client";

import { useEntrance } from "./case-motion";
import { Headline } from "./Headline";
import styles from "./Decisions.module.css";

/** Three calls of Rubén's: each one takes steps out of the way. */
const decisions = [
  {
    title: "Sin tocar código",
    from: "Panel",
    cut: ["Programarlo", "Publicar la web"],
    to: "A la venta",
    why: "Elegí Next.js con un panel propio: el equipo cambia un producto y ya está en la tienda.",
  },
  {
    title: "Sin salir de la web",
    from: "Carrito",
    cut: ["Ir a otra página"],
    to: "Pagado",
    why: "Stripe cobra dentro de la propia tienda, en el mismo paso.",
  },
  {
    title: "Sin crear una cuenta",
    from: "Carrito",
    cut: ["Registrarse"],
    to: "Descarga",
    why: "Se compra como invitado y la cuenta es opcional.",
  },
];

/** How far the pieces pull the string down, in hundredths of its box. */
const SAG = 34;
const LEVEL = 26;
const draw = (sag: number) =>
  `M0 ${LEVEL}Q50 ${(LEVEL + 2 * sag).toFixed(2)} 100 ${LEVEL}`;

function Decision({ title, from, cut, to, why }: (typeof decisions)[number]) {
  const ref = useEntrance<HTMLLIElement>((kit, host) => {
    const part = (name: string) =>
      host.querySelectorAll<HTMLElement>(`[data-part="${name}"]`);
    const string = host.querySelector("path")!;
    const clock = { time: 0 };
    const last = 620 + cut.length * 260;
    // Free of its weight, the string springs back and swings until it is still.
    const paint = () => {
      const { time } = clock;
      const sag =
        time >= 1
          ? 0
          : SAG * Math.exp(-5.4 * time) * Math.cos(time * Math.PI * 11);
      string.setAttribute("d", draw(sag));
    };
    return kit
      .createTimeline({ autoplay: false, onRender: paint })
      .add(
        part("strike"),
        {
          scaleX: [0, 1],
          duration: 260,
          ease: "inOutQuart",
          delay: kit.stagger(260),
        },
        420,
      )
      .add(
        part("piece"),
        {
          translateY: ["-1.5rem", "0rem"],
          rotate: {
            from: 0,
            to: (_?: unknown, index = 0) => (index % 2 ? 5 : -5),
          },
          duration: 780,
          ease: "outBounce",
          delay: kit.stagger(260),
        },
        660,
      )
      .add(clock, { time: [0, 1], duration: 1500, ease: "linear" }, last)
      .add(
        part("title"),
        { translateY: ["112%", "0%"], duration: 820, ease: "outExpo" },
        last,
      );
  }, 22);
  return (
    <li ref={ref}>
      <div className={styles.copy}>
        <h4 className={styles.name}>
          <span data-part="title">{title}</span>
        </h4>
        <p className={styles.why}>{why}</p>
      </div>
      <div className={styles.route}>
        <span className={styles.end}>{from}</span>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={draw(0)} />
        </svg>
        <p className={styles.pieces}>
          {cut.map((step) => (
            <del key={step} data-part="piece">
              {step}
              <span className={styles.strike} data-part="strike" />
            </del>
          ))}
        </p>
        <span className={styles.end}>{to}</span>
      </div>
    </li>
  );
}

export function Decisions() {
  return (
    <div className={styles.decisions} data-tour="9000">
      <Headline
        id="lng-ruben"
        className={styles.title}
        lines={["Cortar", "también es", "producir."]}
        wideLines={["Cortar también es producir."]}
      />
      <ol className={styles.list}>
        {decisions.map((decision) => (
          <Decision key={decision.title} {...decision} />
        ))}
      </ol>
    </div>
  );
}
