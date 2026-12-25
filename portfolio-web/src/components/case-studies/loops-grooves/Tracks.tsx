"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { loadedMotion, type MotionKit } from "@/lib/motion";
import { createBeatPlayer, type BeatPlayer } from "./beat-player";
import { drawBar, fitCanvas, overshoot } from "./canvas";
import { prefersReducedMotion, useInView, whenSeen } from "./case-motion";
import { CommitTip } from "./CommitTip";
import { Headline } from "./Headline";
import {
  commitLevel,
  commits,
  commitStep,
  days,
  totalSteps,
  tracks,
  type Commit,
} from "./history";
import styles from "./Tracks.module.css";

const steps = days.flatMap((day) =>
  day.commits.map((commit) => commitStep(commit, day)),
);
const laneOf = new Map(tracks.map(({ id }, lane) => [id, lane]));

/** One clip per area and day, as long as the commits it holds. */
const clips = days.flatMap((day) =>
  tracks.flatMap(({ id }, lane) => {
    const own = day.commits.filter((commit) => commit.track === id);
    return own.length
      ? [{ lane, from: steps[own[0].index], to: steps[own.at(-1)!.index] }]
      : [];
  }),
);
const count = (track: string, day: number) =>
  commits.filter((commit) => commit.track === track && commit.day === day)
    .length;

const INVITATION = "Escuchar los 12 días en 22 segundos";

const SWEEP = 1500;
const POP = 420;
const ENTRANCE = SWEEP + POP;

interface Arrangement {
  hover(commit: Commit | null): void;
  /** Follows a step function until it returns null. */
  follow(
    position: () => number | null,
    onCommit: (commit: Commit) => void,
  ): void;
}

export function Tracks({ active }: { active: boolean }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const arrangement = useRef<Arrangement | null>(null);
  const player = useRef<BeatPlayer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState<Commit | null>(null);
  const [hovered, setHovered] = useState<Commit | null>(null);
  const near = useInView(section, "0px");

  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!target || !context) return;
    const palette = getComputedStyle(target);
    const color = (name: string) => palette.getPropertyValue(name).trim();
    const blue = color("--lng");
    const soft = color("--lng-soft");
    const line = color("--lng-line");
    const night = color("--lng-night");
    const kit = loadedMotion();
    const still = !kit || prefersReducedMotion();
    const clock = { elapsed: still ? ENTRANCE : 0 };
    let width = 0;
    let height = 0;
    let head: number | null = null;
    let aim: Commit | null = null;
    let frame = 0;

    const paint = () => {
      const unit = width / totalSteps;
      const lane = height / tracks.length;
      // On narrow screens each track name takes the top of its own lane.
      const label = target.dataset.compact === "true" ? 20 : 0;
      const room = lane - label - 8;
      const middle = (index: number) => index * lane + label + room / 2 + 4;
      const arrival = (step: number) =>
        (clock.elapsed - (step / totalSteps) * SWEEP) / POP;
      context.clearRect(0, 0, width, height);
      context.globalAlpha = 1;
      context.fillStyle = line;
      for (const { start } of days)
        context.fillRect(Math.round(start * unit), 0, 1, height);
      for (const clip of clips) {
        const shown = Math.min(1, Math.max(0, arrival(clip.from)));
        if (!shown) continue;
        const pad = Math.max(2, unit * 0.7);
        const from = clip.from * unit - pad;
        const size = (clip.to - clip.from) * unit + pad * 2;
        context.globalAlpha = shown;
        context.fillStyle = soft;
        context.beginPath();
        context.roundRect(
          from,
          middle(clip.lane) - room / 2,
          size,
          room,
          Math.min(8, size / 2),
        );
        context.fill();
      }
      const bar = Math.min(5, Math.max(1.2, unit * 0.42));
      commits.forEach((commit, index) => {
        const step = steps[index];
        const shown = overshoot(arrival(step));
        if (shown <= 0) return;
        const level = commitLevel(commit.lines);
        const since = head === null ? 0 : head - step;
        // While it plays, bars wait dimmed, jump on their beat and stay lit.
        const hit = head !== null && since >= 0 ? Math.exp(-since / 2.2) : 0;
        const waiting = head !== null && since < 0;
        context.globalAlpha = waiting
          ? 0.28
          : 0.55 + 0.45 * Math.max(level, hit);
        context.fillStyle = commit === aim || hit > 0.35 ? night : blue;
        drawBar(
          context,
          step * unit,
          middle(laneOf.get(commit.track)!),
          bar * (1 + hit * 0.8),
          Math.min(room, room * (0.16 + 0.7 * level) * shown * (1 + hit * 0.5)),
        );
      });
      if (head !== null && head <= totalSteps) {
        context.globalAlpha = 1;
        context.fillStyle = night;
        context.fillRect(head * unit - 1, 0, 2, height);
      }
    };

    const forgetSize = fitCanvas(target, context, (nextWidth, nextHeight) => {
      width = nextWidth;
      height = nextHeight;
      target.dataset.compact = String(
        getComputedStyle(target).getPropertyValue("--compact").trim() === "1",
      );
      paint();
    });
    let entrance: ReturnType<MotionKit["animate"]> | null = null;
    const forgetView = whenSeen(target, () => {
      if (still) return;
      entrance = kit.animate(clock, {
        elapsed: ENTRANCE,
        duration: ENTRANCE,
        ease: "linear",
        onUpdate: paint,
      });
    });
    arrangement.current = {
      hover(commit) {
        aim = commit;
        if (head === null) paint();
      },
      follow(position, onCommit) {
        entrance?.complete();
        cancelAnimationFrame(frame);
        let last = -1;
        const advance = () => {
          head = position();
          paint();
          if (head === null) return;
          let reached = last;
          while (reached + 1 < steps.length && steps[reached + 1] <= head)
            reached++;
          if (reached !== last) onCommit(commits[(last = reached)]);
          frame = requestAnimationFrame(advance);
        };
        advance();
      },
    };
    return () => {
      arrangement.current = null;
      entrance?.cancel();
      cancelAnimationFrame(frame);
      forgetView();
      forgetSize();
    };
  }, []);

  useEffect(
    () => () => {
      player.current?.dispose();
      player.current = null;
    },
    [],
  );

  const stop = () => {
    player.current?.stop();
    setPlaying(false);
    setCurrent(null);
  };
  // The music never outlives what it illustrates.
  if (playing && !(active && near)) {
    setPlaying(false);
    setCurrent(null);
  }
  useEffect(() => {
    if (!playing) player.current?.stop();
  }, [playing]);

  const play = async () => {
    setHovered(null);
    setPlaying(true);
    player.current ??= createBeatPlayer(() => {
      setPlaying(false);
      setCurrent(null);
    });
    try {
      await player.current.play();
      arrangement.current?.follow(player.current.position, setCurrent);
    } catch {
      // Without audio there is nothing to follow.
      setPlaying(false);
    }
  };

  const followPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (playing) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const step = ((event.clientX - bounds.left) / bounds.width) * totalSteps;
    const lane = Math.min(
      tracks.length - 1,
      Math.floor(
        ((event.clientY - bounds.top) / bounds.height) * tracks.length,
      ),
    );
    let nearest: Commit | null = null;
    for (const commit of commits)
      if (
        laneOf.get(commit.track) === lane &&
        (!nearest ||
          Math.abs(steps[commit.index] - step) <
            Math.abs(steps[nearest.index] - step))
      )
        nearest = commit;
    if (nearest && Math.abs(steps[nearest.index] - step) > 3) nearest = null;
    setHovered(nearest);
    arrangement.current?.hover(nearest);
  };
  const leave = () => {
    setHovered(null);
    arrangement.current?.hover(null);
  };

  return (
    <section
      ref={section}
      className={styles.tracks}
      aria-labelledby="lng-tracks"
      data-case-section="pistas"
      data-tour="7500"
    >
      <div className={styles.intro}>
        <Headline
          id="lng-tracks"
          className={styles.title}
          lines={["Doce días,", "siete pistas."]}
          wideLines={["Doce días, siete pistas."]}
        />
        <p className={styles.lead}>
          La primera versión era en Astro, desde noviembre de 2025. El 13 de
          diciembre empecé de nuevo en Next.js. Aproveché la identidad y la base
          de los pagos; las páginas y el panel son nuevos.
        </p>
      </div>
      <div className={styles.transport}>
        <button
          type="button"
          className={styles.play}
          onClick={playing ? stop : () => void play()}
          aria-label={playing ? "Parar" : INVITATION}
        >
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <path
              d={playing ? "M6.5 6.5h11v11h-11z" : "M8 5v14l11-7z"}
              fill="currentColor"
            />
          </svg>
        </button>
        <p className={styles.status}>
          <span>
            <strong>{INVITATION}</strong>
            Los 176 commits, hechos música. Cada pista es un instrumento.
          </span>
          {current && (
            <span>
              <strong>
                {current.day} dic, {current.time}
              </strong>
              {current.text}
            </span>
          )}
        </p>
      </div>
      <div className={styles.arrangement} aria-hidden="true">
        <ol className={styles.days}>
          {days.map(({ day, commits: own, start, steps: size }) =>
            own.length || day === 15 ? (
              <li
                key={day}
                data-quiet={!own.length || undefined}
                style={
                  {
                    "--from": start / totalSteps,
                    "--size": (own.length ? size : size * 3) / totalSteps,
                  } as CSSProperties
                }
              >
                {own.length ? day : "15 a 17"}
                {day === 13 && <span> dic</span>}
              </li>
            ) : null,
          )}
        </ol>
        <ol className={styles.names}>
          {tracks.map(({ id, name }) => (
            <li key={id}>{name}</li>
          ))}
        </ol>
        <div
          className={styles.lanes}
          onPointerMove={followPointer}
          onPointerDown={followPointer}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") leave();
          }}
          onPointerCancel={leave}
        >
          <canvas ref={canvas} />
          {hovered && !playing && (
            <CommitTip
              commit={hovered}
              place={steps[hovered.index] / totalSteps}
              onDismiss={leave}
            />
          )}
        </div>
      </div>
      <table className={styles.table}>
        <caption>Commits por pista y día, diciembre de 2026</caption>
        <thead>
          <tr>
            <th scope="col">Pista</th>
            {days.map(({ day }) => (
              <th key={day} scope="col">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tracks.map(({ id, name }) => (
            <tr key={id}>
              <th scope="row">{name}</th>
              {days.map(({ day }) => (
                <td key={day}>{count(id, day)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <dl className={styles.notes}>
        <div>
          <dt>18 de diciembre</dt>
          <dd>Cinco sesiones de Claude en dos horas, cada una en su rama.</dd>
        </div>
        <div>
          <dt>19 de diciembre</dt>
          <dd>La web nueva sustituye a la antigua, ya en internet.</dd>
        </div>
        <div>
          <dt>Todos los días</dt>
          <dd>
            Notas es la única pista que no descansa: qué cambió, qué se comprobó
            y qué falta.
          </dd>
        </div>
      </dl>
    </section>
  );
}
