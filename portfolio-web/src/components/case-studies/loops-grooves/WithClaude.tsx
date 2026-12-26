"use client";

import type { CSSProperties } from "react";
import { assetPath } from "@/lib/asset-path";
import { useEntrance } from "./case-motion";
import { Edge } from "./Edge";
import { passes, RETRY, score, takes } from "./method";
import { PlayButton } from "./PlayButton";
import { across, along } from "./signal";
import { Strings, type StringLink } from "./Strings";
import { useScores } from "./use-scores";
import styles from "./WithClaude.module.css";

const drawings: Record<string, string> = {
  normas: "M7 3.5h7l4.5 4.5v12.5H7zM13.8 3.7v4.5h4.5M10.2 12.4h5M10.2 16.2h5",
  skills:
    "M12 6.6c-2.2-1.6-5-2.1-8.4-1.8v13.4c3.4-.3 6.2.2 8.4 1.8 2.2-1.6 5-2.1 8.4-1.8V4.8C17 4.5 14.2 5 12 6.6ZM12 6.6V20",
  hooks:
    "M12 3.4l7.2 2.7v5.3c0 4.4-2.8 7.5-7.2 9.2-4.4-1.7-7.2-4.8-7.2-9.2V6.1z",
  investigador:
    "M10.7 17.4a6.7 6.7 0 1 0 0-13.4 6.7 6.7 0 0 0 0 13.4ZM15.6 15.6l4.9 4.9",
  revisor:
    "M2.8 12c2.3-4.2 5.4-6.3 9.2-6.3s6.9 2.1 9.2 6.3c-2.3 4.2-5.4 6.3-9.2 6.3S5.1 16.2 2.8 12ZM12 14.9a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8Z",
  verificador:
    "M12 20.6a8.6 8.6 0 1 0 0-17.2 8.6 8.6 0 0 0 0 17.2ZM8.2 12.4l2.6 2.6 5-5.6",
};

const pads = takes.filter(({ pieces }) => !pieces).map(({ id }) => id);
/**
 * The takes go across on wide screens and down on the others. Either way, a
 * string is drawn from its pad, whichever end the signal comes from.
 */
const links: StringLink[] = passes.map((link) => ({
  ...link,
  curve: (a, b, at) => {
    const join = Math.abs(at(pads[0]).y - at(pads[1]).y) < 4 ? across : along;
    if (pads.includes(link.from)) return join(a, b);
    const back = join(b, a);
    return (t) => back(1 - t);
  },
}));
const scores = [score];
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
  const step = score.beats[started - 1]?.step ?? 0;
  const attempt = animated && step <= RETRY ? 1 : 2;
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
            Quien produce un disco no toca cada instrumento: decide cómo suena y
            repite la toma hasta que está bien. Así trabajo con Claude Code, con
            mi propio plugin de skills, subagentes y hooks.
          </p>
          {animated && <PlayButton state={state} onToggle={toggle} />}
        </div>
        <div ref={map} className={styles.graph}>
          <Strings ref={strings} links={links} />
          <ol className={styles.takes}>
            {takes.map(({ id, who, name, text, pieces }) => (
              <li key={id} className={styles.take} data-who={who}>
                {!pieces && (
                  <span className={styles.pad} data-node={id}>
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
                )}
                <p className={styles.words}>
                  <strong>
                    {name}
                    {pieces && who === "claude" && (
                      <span key={attempt} className={styles.attempt}>
                        Toma {attempt}
                      </span>
                    )}
                  </strong>
                  {text}
                </p>
                {pieces && (
                  <ul className={styles.pieces}>
                    {pieces.map(({ id, name }) => (
                      <li
                        key={id}
                        className={styles.piece}
                        data-node={id}
                        data-again={
                          (animated &&
                            step === RETRY &&
                            id === "verificador") ||
                          undefined
                        }
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d={drawings[id]} />
                        </svg>
                        {name}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
