"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { loadedMotion, type MotionKit } from "@/lib/motion";
import { drawBar, fitCanvas, overshoot } from "./canvas";
import { prefersReducedMotion, whenSeen } from "./case-motion";
import { CommitTip, describeLines } from "./CommitTip";
import { commitLevel, commits, days } from "./history";
import styles from "./CommitWave.module.css";

/** Room, in bars, for the three days without commits. */
const QUIET_ROOM = 8;
const quietIndex = days.findIndex(({ commits: own }) => !own.length);
const firstAfterQuiet = days
  .slice(quietIndex)
  .find(({ commits: own }) => own.length)!.commits[0].index;
const totalUnits = commits.length + QUIET_ROOM;
const unitOf = (index: number) =>
  index + 0.5 + (index >= firstAfterQuiet ? QUIET_ROOM : 0);
/** Position of a commit from 0 to 1 along the wave. */
const placeOf = (index: number) => unitOf(index) / totalUnits;

const STAGGER = 5;
const GROW = 760;
const GROW_TOTAL = commits.length * STAGGER + GROW;

function nearestCommit(place: number) {
  let nearest = 0;
  for (const { index } of commits)
    if (Math.abs(placeOf(index) - place) < Math.abs(placeOf(nearest) - place))
      nearest = index;
  return nearest;
}

/**
 * The project as a sound wave: one bar per commit, taller with more lines.
 * It works as a slider, so the keyboard can read every commit too.
 */
export function CommitWave({ delay = 0 }: { delay?: number }) {
  const surface = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const point = useRef<(index: number | null) => void>(() => {});
  // The keyboard resumes where the pointer left off.
  const [position, setPosition] = useState(0);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const host = surface.current;
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!host || !target || !context) return;
    const palette = getComputedStyle(host);
    const blue = palette.getPropertyValue("--lng").trim();
    const night = palette.getPropertyValue("--lng-night").trim();
    const still = prefersReducedMotion();
    const kit = loadedMotion();
    const clock = { elapsed: kit && !still ? 0 : GROW_TOTAL };
    let width = 0;
    let height = 0;
    let frame = 0;
    let before = 0;
    let lift = 0;
    let focus = 0;
    let aim: number | null = null;

    const paint = () => {
      const unit = width / totalUnits;
      const bar = Math.max(1, unit * 0.62);
      context.clearRect(0, 0, width, height);
      for (const { index, lines } of commits) {
        const arrival = overshoot((clock.elapsed - index * STAGGER) / GROW);
        if (arrival <= 0) continue;
        const near = lift * Math.exp(-((index - focus) ** 2) / 34);
        const base = commitLevel(lines);
        const level = base + (1 - base) * 0.34 * near;
        context.globalAlpha = Math.min(1, 0.36 + 0.64 * level + 0.4 * near);
        context.fillStyle = index === aim ? night : blue;
        drawBar(
          context,
          unitOf(index) * unit,
          height / 2,
          bar,
          level * height * 0.96 * arrival,
        );
      }
      // Three quiet dots stand for the days without commits.
      if (clock.elapsed > quietIndex * STAGGER) {
        context.globalAlpha = 0.3;
        context.fillStyle = blue;
        const from = commits[firstAfterQuiet - 1].index + 1;
        for (let dot = 0; dot < 3; dot++) {
          context.beginPath();
          context.arc(
            (from + (QUIET_ROOM / 4) * (dot + 1)) * unit,
            height / 2,
            Math.max(1, bar * 0.45),
            0,
            Math.PI * 2,
          );
          context.fill();
        }
      }
    };

    const settle = (now: number) => {
      frame = 0;
      const step = still ? 1 : 1 - Math.exp(-(now - before) / 70);
      before = now;
      const goal = aim === null ? 0 : 1;
      if (aim !== null) focus += (aim - focus) * (lift < 0.02 ? 1 : step);
      lift += (goal - lift) * step;
      if (Math.abs(goal - lift) < 0.004) lift = goal;
      paint();
      if (lift !== goal || (aim !== null && Math.abs(aim - focus) > 0.02))
        frame = requestAnimationFrame(settle);
    };
    point.current = (index) => {
      aim = index;
      if (frame) return;
      before = performance.now() - 16;
      frame = requestAnimationFrame(settle);
    };

    const forgetSize = fitCanvas(target, context, (nextWidth, nextHeight) => {
      width = nextWidth;
      height = nextHeight;
      paint();
    });
    let growth: ReturnType<MotionKit["animate"]> | null = null;
    const forgetView = whenSeen(host, () => {
      if (!kit || still) return;
      growth = kit.animate(clock, {
        elapsed: GROW_TOTAL,
        duration: GROW_TOTAL,
        delay,
        ease: "linear",
        onUpdate: paint,
      });
    });
    return () => {
      growth?.cancel();
      cancelAnimationFrame(frame);
      forgetView();
      forgetSize();
      point.current = () => {};
    };
  }, [delay]);

  const commit = commits[position];
  const select = (index: number | null) => {
    if (index !== null) setPosition(index);
    setReading(index !== null);
    point.current(index);
  };
  const followPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    select(nearestCommit((event.clientX - bounds.left) / bounds.width));
  };
  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const day = days.findIndex(({ day }) => day === commit.day);
    const jump = (direction: 1 | -1) => {
      const rest =
        direction === 1 ? days.slice(day + 1) : days.slice(0, day).reverse();
      return rest.find(({ commits: own }) => own.length)?.commits[0].index;
    };
    const next = {
      ArrowRight: position + 1,
      ArrowUp: position + 1,
      ArrowLeft: position - 1,
      ArrowDown: position - 1,
      PageUp: jump(1) ?? commits.length - 1,
      PageDown: jump(-1) ?? 0,
      Home: 0,
      End: commits.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    select(Math.min(commits.length - 1, Math.max(0, next)));
  };

  return (
    <div className={styles.wave}>
      <div
        ref={surface}
        className={styles.surface}
        role="slider"
        tabIndex={0}
        aria-label="Los 176 commits del proyecto, en orden"
        aria-valuemin={1}
        aria-valuemax={commits.length}
        aria-valuenow={position + 1}
        aria-valuetext={`${commit.day} de diciembre, ${commit.time}. ${commit.text}. ${describeLines(commit.lines)}.`}
        onPointerMove={followPointer}
        onPointerDown={followPointer}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") select(null);
        }}
        onPointerCancel={() => select(null)}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) select(position);
        }}
        onBlur={() => select(null)}
        onKeyDown={handleKey}
      >
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        {reading && (
          <CommitTip
            commit={commit}
            place={placeOf(position)}
            onDismiss={() => select(null)}
          />
        )}
      </div>
      <ol className={styles.days} aria-hidden="true">
        {days
          .filter(({ commits: own }) => own.length)
          .map(({ day, commits: own }) => (
            <li
              key={day}
              style={
                { "--place": placeOf(own[0].index) } as React.CSSProperties
              }
              data-live={day === 19 || undefined}
            >
              {day}
              {day === 13 && <span> dic</span>}
              {day === 19 && <span>, publicada</span>}
            </li>
          ))}
      </ol>
    </div>
  );
}
