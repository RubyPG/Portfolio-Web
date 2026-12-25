import { Credits } from "./Credits";
import { Decisions } from "./Decisions";
import { Edge } from "./Edge";
import styles from "./Producer.module.css";
import { YearBefore } from "./YearBefore";

/** Rubén's own part, in the colours of the portfolio instead of the shop's. */
export function Producer({ onContact }: { onContact?: () => void }) {
  return (
    <section
      className={styles.producer}
      aria-labelledby="lng-ruben"
      data-case-section="ruben"
    >
      <Edge className={styles.edge} />
      <div className={styles.paper}>
        <Decisions />
        <YearBefore />
      </div>
      <Credits onContact={onContact} />
    </section>
  );
}
