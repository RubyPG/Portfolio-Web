"use client";

import type { CSSProperties } from "react";
import { useEntrance } from "./case-motion";
import { Headline } from "./Headline";
import { commitLevel, commits } from "./history";
import styles from "./Branches.module.css";

/** The evening of 18 December, from the repository. */
const branches: {
  name: string;
  from: string;
  to: string;
  /** Times of its commits, as they are in the history. */
  times: string[];
  /** Grows out of the panel's work instead of main. */
  main?: boolean;
  /** No room along its own line: the name goes before it. */
  before?: boolean;
  /** Left main days before, so its line comes from outside the graph. */
  older?: boolean;
}[] = [
  {
    name: "Ondas",
    from: "20:13",
    to: "20:28",
    times: ["20:13"],
    before: true,
  },
  { name: "Banners", from: "20:28", to: "21:00", times: ["20:58"] },
  {
    name: "Panel",
    from: "19:50",
    to: "21:02",
    times: ["20:24", "20:50"],
  },
  {
    name: "Hosting",
    from: "19:44",
    to: "20:28",
    times: ["19:53"],
    older: true,
  },
  {
    name: "Idiomas",
    from: "20:50",
    to: "21:37",
    times:
      "21:00 21:02 21:06 21:09 21:15 21:17 21:21 21:22 21:23 21:27 21:29 21:31".split(
        " ",
      ),
    main: true,
    before: true,
  },
];

const evening = commits.filter(({ day }) => day === 18);

const minutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};
const START = minutes("19:44");
const END = minutes("21:40");
/** Position on the time axis, from 0 to 1. */
const at = (time: string) => (minutes(time) - START) / (END - START);
const x = (time: string) => `${at(time) * 100}%`;

const SWEEP = 1700;

export function Branches() {
  const graph = useEntrance<HTMLDivElement>((kit, host) => {
    const marks = [...host.querySelectorAll<HTMLElement>("[data-at]")];
    return kit
      .createTimeline({ autoplay: false })
      .add(
        host.querySelectorAll<HTMLElement>("[data-sweep]"),
        {
          clipPath: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"],
          duration: SWEEP,
          ease: "linear",
        },
        0,
      )
      .add(
        marks,
        {
          scaleY: [0, 1],
          duration: 420,
          ease: "outBack(2.2)",
          // Each commit lands as the sweep goes past it.
          delay: (_target?: unknown, index = 0) =>
            Number(marks[index].dataset.at) * SWEEP,
        },
        0,
      );
  });
  return (
    <div className={styles.branches} data-tour="7500">
      <div className={styles.copy}>
        <Headline
          level={4}
          className={styles.title}
          lines={["Cinco ramas,", "dos horas."]}
        />
        <p>
          18 de diciembre. Cinco sesiones de Claude, cada una en su rama.
          Mientras una traduce la web, otras dos la están cambiando: a las 21:00
          recoge los banners y a las 21:03, el panel.
        </p>
      </div>
      <div
        ref={graph}
        className={styles.graph}
        role="img"
        aria-label="Entre las 19:53 y las 21:37: ondas, banners, panel, guía de hosting e idiomas. Las cinco ramas acaban en main esa misma noche."
      >
        <div className={styles.sweep} data-sweep>
          <span className={styles.trunk}>main</span>
          {["20:00", "21:00"].map((time) => (
            <span key={time} className={styles.hour} style={{ left: x(time) }}>
              {time}
            </span>
          ))}
          {["21:00", "21:03"].map((time) => (
            <span
              key={time}
              className={styles.intake}
              style={{ left: x(time) }}
            />
          ))}
          {branches.map(({ name, from, to, main, older, before }, lane) => (
            <span
              key={name}
              className={styles.branch}
              data-main={main}
              data-older={older}
              data-before={before}
              style={
                {
                  "--lane": lane,
                  "--root": main ? 3 : 0,
                  left: x(from),
                  width: `${(at(to) - at(from)) * 100}%`,
                } as CSSProperties
              }
            >
              <span className={styles.name}>{name}</span>
            </span>
          ))}
        </div>
        {branches.map(({ times, main }, lane) =>
          evening
            .filter(({ time }) => times.includes(time))
            .map(({ index, time, lines }) => (
              <span
                key={index}
                className={styles.commit}
                data-at={at(time)}
                data-main={main}
                style={
                  {
                    "--lane": lane,
                    "--level": commitLevel(lines),
                    left: x(time),
                  } as CSSProperties
                }
              />
            )),
        )}
      </div>
    </div>
  );
}
