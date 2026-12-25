"use client";

import { Branches } from "./Branches";
import { useEntrance } from "./case-motion";
import { Edge } from "./Edge";
import { Rules } from "./Rules";
import { Session } from "./Session";
import { Trial } from "./Trial";
import styles from "./WithClaude.module.css";

export function WithClaude() {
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
  return (
    <section
      className={styles.section}
      tabIndex={-1}
      aria-labelledby="lng-claude"
      data-case-section="claude"
    >
      <Edge className={styles.edge} />
      <div className={styles.night}>
        <div className={styles.lead} data-tour="6500">
          <h3 ref={title} id="lng-claude" className={styles.title}>
            <span className={styles.spoken}>Claude toca. Yo produzco.</span>
            <span className={styles.plays} data-line aria-hidden="true">
              {[..."Claude toca."].map((letter, index) => (
                <span key={index}>{letter === " " ? "\u00a0" : letter}</span>
              ))}
            </span>
            <span className={styles.produces} data-line aria-hidden="true">
              <span>Yo produzco.</span>
            </span>
          </h3>
          <p className={styles.text}>
            Quien produce un disco no toca cada instrumento. Decide qué suena,
            escucha la toma y la repite hasta que está bien. Así trabajo con
            Claude Code: los 176 commits llevan su firma, y nada se publica sin
            mi visto bueno.
          </p>
        </div>
        <Session />
        <Rules />
        <Branches />
        <Trial />
      </div>
    </section>
  );
}
