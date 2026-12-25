"use client";

import type { CSSProperties } from "react";
import { useEntrance } from "./case-motion";
import { Headline } from "./Headline";
import styles from "./Trial.module.css";

/** One question about the code, answered twice. From the decision record. */
const results = [
  { name: "Consultas", without: 13, with: 5, unit: "" },
  { name: "Tokens", without: 76675, with: 67838, unit: "" },
  { name: "Tiempo", without: 31, with: 30, unit: " s" },
];
const format = (value: number, unit: string) =>
  value.toLocaleString("es-ES", { useGrouping: "always" }) + unit;

/** Testing a tool before adopting it, with a result that is only half good. */
export function Trial() {
  const chart = useEntrance<HTMLTableElement>((kit, host) =>
    kit
      .createTimeline({ autoplay: false })
      .add(host.querySelectorAll<HTMLElement>("[data-bar]"), {
        scaleX: [0, 1],
        duration: 900,
        ease: "outExpo",
        delay: kit.stagger(80),
      }),
  );
  return (
    <div className={styles.trial} data-tour="6000">
      <div className={styles.copy}>
        <Headline
          level={4}
          className={styles.title}
          lines={["Medir antes", "de adoptar."]}
        />
        <p>
          Un mapa del código prometía ahorrarle trabajo a Claude. Hice la misma
          pregunta con y sin él: consultó menos y gastó algo menos, pero tardó
          lo mismo. Se quedó cuando pudo actualizarse solo, sin gastar tokens.
        </p>
      </div>
      <table ref={chart} className={styles.chart}>
        <caption>La misma pregunta, en otro proyecto</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">Sin mapa</th>
            <th scope="col">Con mapa</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={result.name}>
              <th scope="row">{result.name}</th>
              {(["without", "with"] as const).map((column) => (
                <td key={column} data-column={column}>
                  <span
                    data-bar
                    style={
                      {
                        "--share": result[column] / result.without,
                      } as CSSProperties
                    }
                  />
                  {format(result[column], result.unit)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
