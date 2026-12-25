"use client";

import type { RefObject } from "react";
import styles from "./PlayerBar.module.css";

interface PlayerBarProps {
  parts: readonly { name: string }[];
  current: number;
  playing: boolean;
  /** Progress of each part, painted from the scroll position. */
  fills: RefObject<(HTMLElement | null)[]>;
  toggle: RefObject<HTMLButtonElement | null>;
  onToggle?: () => void;
  onJump: (index: number) => void;
}

/** The presentation as a record: its parts are the tracks. */
export function PlayerBar({
  parts,
  current,
  playing,
  fills,
  toggle,
  onToggle,
  onJump,
}: PlayerBarProps) {
  return (
    <nav
      className={styles.bar}
      aria-label="Partes de la presentación"
      data-player
    >
      {onToggle && (
        <button
          ref={toggle}
          type="button"
          className={styles.toggle}
          aria-label={
            playing ? "Pausar la presentación" : "Reproducir la presentación"
          }
          onClick={onToggle}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              d={
                playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"
              }
              fill="currentColor"
            />
          </svg>
        </button>
      )}
      <ol className={styles.parts}>
        {parts.map(({ name }, index) => (
          <li key={name} data-current={index === current || undefined}>
            <button
              type="button"
              aria-current={index === current || undefined}
              onClick={() => onJump(index)}
            >
              <span className={styles.line}>
                <span
                  ref={(node) => {
                    fills.current[index] = node;
                  }}
                />
              </span>
              <span className={styles.name}>{name}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className={styles.now} aria-hidden="true">
        {parts[current].name}
        <span>
          {current + 1} de {parts.length}
        </span>
      </p>
      <button
        type="button"
        className={styles.next}
        aria-label={
          current === parts.length - 1
            ? "Volver al principio"
            : "Parte siguiente"
        }
        onClick={() => onJump((current + 1) % parts.length)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
            d={
              current === parts.length - 1
                ? "M12 19V5m-6 6 6-6 6 6"
                : "M12 5v14m-6-6 6 6 6-6"
            }
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>
    </nav>
  );
}
