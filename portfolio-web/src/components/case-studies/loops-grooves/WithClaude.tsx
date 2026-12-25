"use client";

import type { CSSProperties } from "react";
import { assetPath } from "@/lib/asset-path";
import { useEntrance } from "./case-motion";
import { Edge } from "./Edge";
import { passes, score, takes } from "./method";
import { PlayButton } from "./PlayButton";
import { cable } from "./signal";
import { Strings, type StringLink } from "./Strings";
import { useScores } from "./use-scores";
import styles from "./WithClaude.module.css";

const [first, second] = takes;
/** The takes go across on wide screens and down on the others. */
const links: StringLink[] = passes.map((link) => ({
  ...link,
  curve: (a, b, at) =>
    cable(a, b, Math.abs(at(first.id).y - at(second.id).y) < 4 ? "x" : "y"),
}));
const scores = [score];
/** The signal that goes back. */
const RETRY = 4;
const claude = {
  "--icon": `url("${assetPath("/icons/stack/claude.svg")}")`,
} as CSSProperties;

export function WithClaude() {
  const { map, strings, started, state, animated, toggle } = useScores(scores);
  const title = useEntrance<HTMLHeadingElement>((kit, host) => {
    const [plays, produces] = host.querySelectorAll<HTMLElement>("[data-line]");
    return (
      kit
        .createTimeline({ autoplay: false })
        // Claude's line goes in note by note; Rubén's, in one take.
        .add(
          plays.children,
          {
            scaleY: [0, 1],
            duration: 900,
            ease: "outElastic(1, 0.62)",
            delay: kit.stagger(46),
          },
          0,
        )
        .add(
          produces.children,
          { translateY: ["118%", "0%"], duration: 1000, ease: "outExpo" },
          720,
        )
    );
  });
  // The tests send the first take back.
  const again = animated && started === RETRY;
  const attempt = animated && started <= RETRY ? 1 : 2;
  return (
    <>
      <Edge className={styles.edge} />
      <section
        className={styles.section}
        aria-labelledby="lng-claude"
        data-case-section="claude"
        data-tour="11500"
      >
        <h3 ref={title} id="lng-claude" className={styles.title}>
          <span className="sr-only">Claude toca. Yo produzco.</span>
          <span className={styles.plays} data-line aria-hidden="true">
            {[..."Claude toca."].map((letter, index) => (
              <span key={index}>{letter === " " ? "\u00a0" : letter}</span>
            ))}
          </span>
          <span className={styles.produces} data-line aria-hidden="true">
            <span>Yo produzco.</span>
          </span>
        </h3>
        <div className={styles.intro}>
          <p>
            Quien produce un disco no toca cada instrumento: decide qué suena y
            repite la toma hasta que está bien. Así trabajo con Claude Code, con
            mi propio plugin de skills, subagentes y hooks.
          </p>
          {animated && <PlayButton state={state} onToggle={toggle} />}
        </div>
        <div ref={map} className={styles.takes}>
          <Strings ref={strings} links={links} />
          <ol>
            {takes.map(({ id, who, name, text }) => (
              <li key={id} data-who={who}>
                <span
                  className={styles.pad}
                  data-node={id}
                  data-again={(again && id === "prueba") || undefined}
                >
                  {who === "claude" ? (
                    <span
                      className={styles.logo}
                      style={claude}
                      role="img"
                      aria-label="Claude"
                    />
                  ) : (
                    "Yo"
                  )}
                </span>
                <p className={styles.take}>
                  <strong>
                    {name}
                    {id === "prueba" && (
                      <span key={attempt} className={styles.attempt}>
                        Toma {attempt}
                      </span>
                    )}
                  </strong>
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
