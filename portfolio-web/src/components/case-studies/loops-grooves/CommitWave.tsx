"use client";

import { useEffect, useRef } from "react";
import { loadedMotion, type MotionKit } from "@/lib/motion";
import { drawBar, fitCanvas, overshoot } from "./canvas";
import { prefersReducedMotion, whenSeen } from "./case-motion";
import { levels } from "./history";
import styles from "./CommitWave.module.css";

const STAGGER = 5;
const GROW = 760;
const GROW_TOTAL = levels.length * STAGGER + GROW;

/** The project as a sound wave: one bar per commit, taller with more lines. */
export function CommitWave({ delay = 0 }: { delay?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!target || !context) return;
    const blue = getComputedStyle(target).getPropertyValue("--lng").trim();
    const kit = loadedMotion();
    const still = prefersReducedMotion() || !kit;
    const clock = { elapsed: still ? GROW_TOTAL : 0 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let before = 0;
    /** The bars around the pointer rise, as if it were the needle. */
    let lift = 0;
    let focus = 0;
    let aim: number | null = null;

    const paint = () => {
      const unit = width / levels.length;
      const bar = Math.max(1, unit * 0.62);
      context.clearRect(0, 0, width, height);
      context.fillStyle = blue;
      levels.forEach((base, index) => {
        const arrival = overshoot((clock.elapsed - index * STAGGER) / GROW);
        if (arrival <= 0) return;
        const near = lift * Math.exp(-((index - focus) ** 2) / 34);
        const level = base + (1 - base) * 0.34 * near;
        context.globalAlpha = Math.min(1, 0.36 + 0.64 * level + 0.4 * near);
        drawBar(
          context,
          (index + 0.5) * unit,
          height / 2,
          bar,
          level * height * 0.96 * arrival,
        );
      });
    };
    const settle = (now: number) => {
      frame = 0;
      const step = 1 - Math.exp(-(now - before) / 70);
      before = now;
      const goal = aim === null ? 0 : 1;
      if (aim !== null) focus += (aim - focus) * (lift < 0.02 ? 1 : step);
      lift += (goal - lift) * step;
      if (Math.abs(goal - lift) < 0.004) lift = goal;
      paint();
      if (lift !== goal || (aim !== null && Math.abs(aim - focus) > 0.02))
        frame = requestAnimationFrame(settle);
    };
    const point = (next: number | null) => {
      aim = next;
      if (frame) return;
      before = performance.now() - 16;
      frame = requestAnimationFrame(settle);
    };
    const waiting = new AbortController();
    if (!still) {
      const options = { signal: waiting.signal, passive: true };
      target.addEventListener(
        "pointermove",
        ({ offsetX, pointerType }) => {
          if (pointerType === "mouse") point((offsetX / width) * levels.length);
        },
        options,
      );
      target.addEventListener("pointerleave", () => point(null), options);
    }

    const forgetSize = fitCanvas(target, context, (nextWidth, nextHeight) => {
      width = nextWidth;
      height = nextHeight;
      paint();
    });
    let growth: ReturnType<MotionKit["animate"]> | null = null;
    const forgetView = whenSeen(target, () => {
      if (still) return;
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
      waiting.abort();
      forgetView();
      forgetSize();
    };
  }, [delay]);

  return <canvas ref={canvas} className={styles.wave} aria-hidden="true" />;
}
