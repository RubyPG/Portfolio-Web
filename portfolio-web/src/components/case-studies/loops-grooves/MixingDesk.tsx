"use client";

import type { CSSProperties } from "react";
import { useEntrance } from "./case-motion";
import { Headline } from "./Headline";
import { cables, channels, inWords, outputs, scores } from "./panel";
import { PlayButton } from "./PlayButton";
import { cable } from "./signal";
import { Strings, type StringLink } from "./Strings";
import { useScores } from "./use-scores";
import { useTabs } from "./use-tabs";
import styles from "./MixingDesk.module.css";

const [first, second] = channels;
/** The desk is a row on wide screens and a column on the others. */
const links: StringLink[] = cables.map((link) => ({
  ...link,
  curve: (a, b, at) =>
    cable(a, b, Math.abs(at(first.id).y - at(second.id).y) < 4 ? "y" : "x"),
}));

/** Where the faders rest: a desk never has all of them level. */
const rest = [0.3, 0.12, 0.42, 0.22, 0.05, 0.36, 0.18, 0.46, 0.1, 0.28, 0.16];

/** The shop's panel as a mixing desk: every section goes somewhere. */
export function MixingDesk() {
  const { map, strings, bar, index, state, animated, choose, settle, toggle } =
    useScores(scores);
  const { list, tab, panel } = useTabs(index, channels.length, choose, true);
  const desk = useEntrance<HTMLDivElement>((kit, host) =>
    kit.createTimeline({ autoplay: false }).add(host.children, {
      translateY: [28, 0],
      opacity: { from: 0, to: 1, duration: 240, ease: "linear" },
      duration: 760,
      ease: "outExpo",
      delay: kit.stagger(36),
    }),
  );
  return (
    <section
      className={styles.panel}
      aria-labelledby="lng-panel"
      data-case-section="panel"
      data-tour="11000"
    >
      <Headline
        id="lng-panel"
        className={styles.title}
        lines={["Todo se", "mueve desde", "el panel."]}
        wideLines={["Todo se mueve desde el panel."]}
      />
      <div className={styles.caption}>
        <div {...panel} className={styles.texts}>
          {channels.map((channel, position) => (
            <p key={channel.id} data-current={position === index || undefined}>
              {channel.text}
              <span className="sr-only"> {inWords(channel)}</span>
            </p>
          ))}
        </div>
        {animated && <PlayButton state={state} onToggle={toggle} />}
      </div>
      <div ref={map} className={styles.board}>
        <Strings ref={strings} links={links} />
        <div
          {...list}
          ref={desk}
          className={styles.channels}
          aria-label="Secciones del panel"
          onFocus={settle}
        >
          {channels.map(({ id, name }, position) => (
            <button
              key={id}
              className={styles.channel}
              style={{ "--rest": rest[position] } as CSSProperties}
              {...tab(position)}
            >
              <span className={styles.name}>{name}</span>
              <span className={styles.fader} aria-hidden="true" />
              <span className={styles.jack} data-node={id} />
              {position === index && <span ref={bar} className={styles.bar} />}
            </button>
          ))}
        </div>
        <ul className={styles.outputs} aria-label="Lo que mueve en la tienda">
          {outputs.map(({ id, name }) => (
            <li key={id} className={styles.output}>
              <span className={styles.jack} data-node={id} />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
