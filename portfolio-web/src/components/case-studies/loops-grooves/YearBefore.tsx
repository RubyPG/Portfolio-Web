"use client";

import type { CSSProperties } from "react";
import { useEntrance } from "./case-motion";
import { Headline } from "./Headline";
import styles from "./YearBefore.module.css";

/** Literal commit messages of the same date in two consecutive years. */
const before = [
  "ya va todo bien",
  "ya va todo bien? xd",
  "ya va todo bien 2",
  "ya va todo bien 4",
  "ya va todo bien 5",
  "ya va todo bien bien bien",
  "solucion final",
  "solucion final 2",
];
const after = [
  "feat(admin): backoffice completo — reembolsos, clientes, cupones y bandeja",
  "feat(banners): banners de la portada editables y carrusel (ADR 0006)",
  "feat(i18n): backoffice en español con diccionario completo y pruebas de idiomas",
  "docs(i18n): ADR 0007, relevo y normas de idiomas",
];
/** Tape stuck by hand is never straight. */
const tilt = [-2.4, 1.6, -1.1, 2.8, -1.9, 1.2, -2.7, 2.1];

export function YearBefore() {
  const lists = useEntrance<HTMLDivElement>((kit, host) => {
    const [tapes, labels] = host.querySelectorAll("ul");
    return kit
      .createTimeline({ autoplay: false })
      .add(
        tapes.children,
        {
          opacity: { from: 0, to: 1, duration: 90, ease: "linear" },
          scale: [1.35, 1],
          duration: 340,
          ease: "outBack(1.6)",
          delay: kit.stagger(130),
        },
        0,
      )
      .add(
        labels.children,
        {
          opacity: { from: 0, to: 1, duration: 260, ease: "linear" },
          translateX: [48, 0],
          duration: 720,
          ease: "outExpo",
          delay: kit.stagger(110),
        },
        1150,
      );
  });
  return (
    <div className={styles.year} data-tour="8500">
      <div className={styles.copy}>
        <Headline
          level={4}
          className={styles.title}
          lines={["Un año antes,", "el mismo día."]}
        />
        <p>
          En 2025 probaba cambios hasta que algo funcionaba. Ahora decido antes
          qué quiero, lo dejo escrito y compruebo el resultado.
        </p>
      </div>
      <div ref={lists} className={styles.lists}>
        <div>
          <h5>18 de diciembre de 2025</h5>
          <p>59 commits. Entre las 13:28 y las 14:46, estos:</p>
          <ul className={styles.tapes}>
            {before.map((message, index) => (
              <li
                key={message}
                style={{ "--tilt": `${tilt[index]}deg` } as CSSProperties}
              >
                {message}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h5>18 de diciembre de 2026</h5>
          <p>23 commits. Entre ellos:</p>
          <ul className={styles.labels}>
            {after.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
