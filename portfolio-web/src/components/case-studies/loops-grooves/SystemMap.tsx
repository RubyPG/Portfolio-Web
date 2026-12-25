"use client";

import type { CSSProperties } from "react";
import { assetPath } from "@/lib/asset-path";
import { useEntrance } from "./case-motion";
import { Edge } from "./Edge";
import { Capitals, Headline } from "./Headline";
import { PlayButton } from "./PlayButton";
import { arc, straight } from "./signal";
import { Strings, type StringLink } from "./Strings";
import { connections, nodes, scores, stories } from "./system";
import { useScores } from "./use-scores";
import { useTabs } from "./use-tabs";
import styles from "./SystemMap.module.css";

/** The pieces without a logo of their own. */
const drawings: Record<string, string> = {
  client:
    "M12 11.4a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4ZM4.8 20c.6-3.8 3.4-5.7 7.2-5.7s6.6 1.9 7.2 5.7",
  team: "M9 11.2a3.3 3.3 0 1 0 0-6.6 3.3 3.3 0 0 0 0 6.6ZM2.8 19.4c.5-3.5 2.9-5.2 6.2-5.2s5.7 1.7 6.2 5.2M15.6 4.9a3.3 3.3 0 0 1 0 6M17.8 14.6c1.9.7 3 2.3 3.4 4.8",
  mail: "M5.4 5.5h13.2A2.4 2.4 0 0 1 21 7.9v8.2a2.4 2.4 0 0 1-2.4 2.4H5.4A2.4 2.4 0 0 1 3 16.1V7.9a2.4 2.4 0 0 1 2.4-2.4ZM3.8 7.2l8.2 6.1 8.2-6.1",
};

const LOOP = 4;
const links: StringLink[] = connections.map((link, index) => ({
  ...link,
  curve:
    index < LOOP
      ? (a, b, at) => arc(straight(at("client"), at("store"))(0.5), a, b)
      : straight,
}));

/** The whole shop on a turntable: what happens in it goes round as a signal. */
export function SystemMap() {
  const {
    map,
    strings,
    bar,
    index,
    started,
    state,
    animated,
    choose,
    settle,
    toggle,
  } = useScores(scores);
  const { list, tab, panel } = useTabs(index, stories.length, choose);
  const pads = useEntrance<HTMLUListElement>((kit, host) =>
    kit.createTimeline({ autoplay: false }).add(host.children, {
      scale: [0.4, 1],
      opacity: { from: 0, to: 1, duration: 200, ease: "linear" },
      duration: 720,
      ease: "outBack(1.8)",
      delay: kit.stagger(70),
    }),
  );
  const { name, outage } = stories[index];
  const { step, label = "" } = scores[index].beats[Math.max(1, started) - 1];
  const showsName = !started || !animated;
  return (
    <>
      <Edge className={styles.edge} />
      <section
        className={styles.system}
        tabIndex={-1}
        aria-labelledby="lng-system"
        data-case-section="sistema"
        data-tour="18500"
      >
        <div className={styles.side}>
          <Headline
            id="lng-system"
            className={styles.title}
            lines={["La tienda", "es un loop."]}
          />
          <p className={styles.lead}>
            Seis piezas conectadas. Elige qué pasa y sigue la señal.
          </p>
          <div
            {...list}
            className={styles.tabs}
            aria-label="Qué pasa en la tienda"
            onFocus={settle}
          >
            {stories.map(({ id, name }, position) => (
              <button key={id} className={styles.tab} {...tab(position)}>
                {name}
                {position === index && (
                  <span ref={bar} className={styles.bar} />
                )}
              </button>
            ))}
          </div>
          <div {...panel} className={styles.story}>
            {stories.map(({ id, steps }, position) => (
              <ol key={id} data-current={position === index || undefined}>
                {steps.map(({ text }, order) => (
                  <li
                    key={text}
                    data-now={
                      !animated || (position === index && order === step)
                        ? true
                        : undefined
                    }
                  >
                    <span className={styles.number}>{order + 1}</span>
                    {text}
                  </li>
                ))}
              </ol>
            ))}
          </div>
          {animated && (
            <div className={styles.play}>
              <PlayButton state={state} onToggle={toggle} />
            </div>
          )}
        </div>
        <div
          ref={map}
          className={styles.map}
          role="img"
          aria-label="Mapa de la tienda. El cliente usa la web, hecha con Next.js. La web habla con WordPress, que guarda productos y pedidos, cobra con Stripe y manda los correos. El equipo entra por la misma web."
        >
          <div className={styles.record} />
          <p className={styles.label}>
            <span key={showsName ? name : `${step} ${label}`}>
              <Capitals>{showsName ? name : label}</Capitals>
            </span>
          </p>
          <Strings ref={strings} links={links} />
          <ul ref={pads} className={styles.nodes}>
            {nodes.map(({ id, name, made, logo, person, x, y }) => (
              <li
                key={id}
                className={styles.node}
                data-node={id}
                data-person={person}
                data-down={
                  (animated && outage?.node === id && step < outage.until) ||
                  undefined
                }
                style={{ "--x": x, "--y": y } as CSSProperties}
              >
                {logo ? (
                  <span
                    className={styles.logo}
                    style={
                      {
                        "--icon": `url("${assetPath(`/icons/stack/${logo}.svg`)}")`,
                      } as CSSProperties
                    }
                  />
                ) : (
                  <svg viewBox="0 0 24 24" className={styles.drawing}>
                    <path d={drawings[id]} />
                  </svg>
                )}
                <span className={styles.name}>{name}</span>
                {made && <span className={styles.made}>{made}</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
