import type { PlayState } from "./use-scores";
import styles from "./PlayButton.module.css";

const looks: Record<PlayState, { text: string; icon: string }> = {
  playing: { text: "Pausar", icon: "M9 5.5v13M15 5.5v13" },
  paused: { text: "Seguir", icon: "M8.5 6v12l9-6z" },
  ended: { text: "Repetir", icon: "M18.5 12a6.5 6.5 0 1 1-2-4.7M17 3.5v4h-4" },
};

/** Stops a graph that moves by itself, or plays it again. */
export function PlayButton({
  state,
  onToggle,
}: {
  state: PlayState;
  onToggle: () => void;
}) {
  const { text, icon } = looks[state];
  return (
    <button type="button" className={styles.button} onClick={onToggle}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d={icon} data-solid={state === "paused" || undefined} />
      </svg>
      {text}
    </button>
  );
}
