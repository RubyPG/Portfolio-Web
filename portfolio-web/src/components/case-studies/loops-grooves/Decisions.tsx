"use client";

import { useEntrance } from "./case-motion";
import { Headline } from "./Headline";
import styles from "./Decisions.module.css";

/** Three calls of Rubén's, each one recorded in the project's decisions. */
const decisions = [
  {
    day: "13 de diciembre",
    before: "Seguir en Astro",
    after: "Next.js y panel propio",
    why: "Claude recomendaba no cambiar. Yo quería editar un producto sin volver a publicar la web.",
  },
  {
    day: "23 de diciembre",
    before: "Dejarla abierta",
    after: "Esperar al catálogo",
    why: "La tienda ya estaba publicada. La puse en mantenimiento hasta que tenga música de verdad que vender.",
  },
  {
    day: "24 de diciembre",
    before: "Cuenta obligatoria",
    after: "Comprar como invitado",
    why: "Era un paso de más antes de pagar. Al repasar la entrega salieron dos fallos graves, arreglados ese mismo día.",
  },
];

function Decision({ day, before, after, why }: (typeof decisions)[number]) {
  const ref = useEntrance<HTMLLIElement>((kit, host) => {
    const [old, strike, next, reason] = ["old", "strike", "next", "reason"].map(
      (part) => host.querySelector<HTMLElement>(`[data-part="${part}"]`)!,
    );
    return kit
      .createTimeline({ autoplay: false })
      .add(old, { opacity: [0, 1], duration: 260, ease: "linear" }, 0)
      .add(strike, { scaleX: [0, 1], duration: 420, ease: "inOutQuart" }, 380)
      .add(
        next,
        { translateY: ["112%", "0%"], duration: 820, ease: "outExpo" },
        660,
      )
      .add(
        reason,
        {
          translateY: [10, 0],
          opacity: [0, 1],
          duration: 420,
          ease: "outCubic",
        },
        860,
      );
  });
  return (
    <li ref={ref}>
      <p className={styles.day}>{day}</p>
      <p className={styles.before}>
        <del data-part="old">
          {before}
          <span className={styles.strike} data-part="strike" />
        </del>
      </p>
      <p className={styles.after}>
        <ins data-part="next">{after}</ins>
      </p>
      <p className={styles.why} data-part="reason">
        {why}
      </p>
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
          <Decision key={decision.day} {...decision} />
        ))}
      </ol>
    </div>
  );
}
