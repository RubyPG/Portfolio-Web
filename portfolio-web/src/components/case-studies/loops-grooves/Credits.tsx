"use client";

import { useRef, type CSSProperties } from "react";
import { assetPath } from "@/lib/asset-path";
import { useEntrance, useInView } from "./case-motion";
import { Edge } from "./Edge";
import { Headline } from "./Headline";
import { commitLevel, commits } from "./history";
import styles from "./Credits.module.css";

const credits: { role: string; names: { name: string; icon?: string }[] }[] = [
  { role: "Producción y diseño", names: [{ name: "Rubén" }] },
  { role: "Código", names: [{ name: "Claude Code", icon: "claudecode" }] },
  {
    role: "Web",
    names: [
      { name: "Next.js", icon: "nextjs" },
      { name: "React", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwind" },
    ],
  },
  {
    role: "Catálogo y pedidos",
    names: [{ name: "WordPress", icon: "wordpress" }, { name: "WooCommerce" }],
  },
  { role: "Cobros", names: [{ name: "Stripe", icon: "stripe" }] },
  {
    role: "Movimiento y sonido",
    names: [{ name: "Anime.js" }, { name: "Web Audio" }],
  },
];

/** The wave of the opening, closed into a record: one groove per commit. */
function CommitRecord() {
  const ref = useRef<HTMLDivElement>(null);
  const spinning = useInView(ref, "0px");
  const grooves = useEntrance<HTMLDivElement>((kit, host) =>
    kit
      .createTimeline({ autoplay: false })
      .add(
        host.querySelectorAll<SVGLineElement>("line"),
        {
          strokeDashoffset: [1, 0],
          duration: 900,
          ease: "outExpo",
          delay: kit.stagger(7),
        },
        0,
      )
      .add(host, { rotate: [-120, 0], duration: 2200, ease: "outExpo" }, 0),
  );
  return (
    <div ref={ref} className={styles.record} aria-hidden="true">
      <div ref={grooves}>
        <div className={styles.disc} data-spinning={spinning}>
          <svg viewBox="-100 -100 200 200">
            <circle r="99.5" className={styles.vinyl} />
            {commits.map(({ index, lines }) => (
              <line
                key={index}
                y1={-36}
                y2={-(38 + commitLevel(lines) * 57)}
                pathLength={1}
                transform={`rotate(${((index * 360) / commits.length).toFixed(2)})`}
              />
            ))}
            <circle r="29" className={styles.label} />
            <image
              href={assetPath("/images/projects/loops-grooves.svg")}
              x="-22"
              y="-22"
              width="44"
              height="44"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function Credits({ onContact }: { onContact?: () => void }) {
  return (
    <>
      <Edge className={styles.edge} />
      <div className={styles.credits} data-tour="6500">
        <CommitRecord />
        <div className={styles.copy}>
          <Headline
            level={4}
            className={styles.title}
            lines={["¿Grabamos", "algo juntos?"]}
          />
          {onContact && (
            <button type="button" className={styles.call} onClick={onContact}>
              Hablemos
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                aria-hidden="true"
              >
                <path
                  d="M5 12h14m-7-7 7 7-7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </svg>
            </button>
          )}
          <dl className={styles.list}>
            {credits.map(({ role, names }) => (
              <div key={role}>
                <dt>{role}</dt>
                <dd>
                  {names.map(({ name, icon }) => (
                    <span key={name}>
                      {icon && (
                        <span
                          className={styles.icon}
                          style={
                            {
                              "--icon": `url("${assetPath(`/icons/stack/${icon}.svg`)}")`,
                            } as CSSProperties
                          }
                        />
                      )}
                      {name}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <p className={styles.state}>
            Publicada el 19 de diciembre de 2026. Está en mantenimiento mientras
            se prepara el catálogo, por eso aquí la enseño con capturas.
          </p>
        </div>
      </div>
    </>
  );
}
