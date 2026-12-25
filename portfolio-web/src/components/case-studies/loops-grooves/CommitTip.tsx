import { useEffect, useRef, type CSSProperties } from "react";
import { tracks, type Commit } from "./history";
import styles from "./CommitTip.module.css";

const trackNames = new Map(tracks.map(({ id, name }) => [id, name]));

export const describeLines = (lines: number) =>
  lines === 1 ? "1 línea" : `${lines.toLocaleString("es-ES")} líneas`;

/** What a bar stands for. It slides with its bar and never leaves the chart. */
export function CommitTip({
  commit,
  place,
  onDismiss,
}: {
  commit: Commit;
  place: number;
  onDismiss: () => void;
}) {
  const tip = useRef<HTMLDivElement>(null);
  // A finger does not hover: the label stays until it touches somewhere else.
  useEffect(() => {
    const chart = tip.current?.parentElement;
    const dismiss = ({ target }: Event) => {
      if (!chart?.contains(target as Node)) onDismiss();
    };
    window.addEventListener("pointerdown", dismiss);
    return () => window.removeEventListener("pointerdown", dismiss);
  }, [onDismiss]);
  return (
    <div
      ref={tip}
      className={styles.tip}
      style={{ "--place": place } as CSSProperties}
      aria-hidden="true"
    >
      <span className={styles.meta}>
        {commit.day} dic, {commit.time}
      </span>
      <span>{commit.text}</span>
      <span className={styles.meta}>
        {trackNames.get(commit.track)}, {describeLines(commit.lines)}
      </span>
    </div>
  );
}
