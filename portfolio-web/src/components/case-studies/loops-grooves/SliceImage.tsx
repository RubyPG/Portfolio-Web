"use client";

import { useEffect, useRef, useState } from "react";
import { loadedMotion, type MotionKit } from "@/lib/motion";
import { prefersReducedMotion } from "./case-motion";
import styles from "./SliceImage.module.css";

interface SliceImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Number of equaliser bars that carry the new picture. */
  slices?: number;
  /** Holds the picture back until its section is ready to show it. */
  active?: boolean;
  /** Extra wait before the bars rise, in milliseconds. */
  delay?: number;
  loading?: "eager" | "lazy";
}

// An irregular order reads as a level meter instead of a curtain.
const order = [4, 9, 1, 6, 11, 3, 8, 0, 5, 10, 2, 7];
const SLICE_GAP = 30;
const SLICE_TIME = 640;

/** Each bar lifts its window and counter-moves its picture, so the image stays still. */
function paintSlices(
  bars: readonly HTMLElement[],
  elapsed: number,
  ease: (value: number) => number,
) {
  bars.forEach((bar, index) => {
    const start = order[index % order.length] * SLICE_GAP;
    const progress = Math.min(1, Math.max(0, (elapsed - start) / SLICE_TIME));
    const hidden = (1 - ease(progress)) * 100;
    bar.style.transform = `translateY(${hidden}%)`;
    (bar.firstElementChild as HTMLElement).style.transform =
      `translateY(${-hidden * BAR_TO_PICTURE}%)`;
  });
}

// The bars are 8% taller than the picture: their round tops end out of view.
const BAR_TO_PICTURE = 1.08;

/** Swaps pictures through vertical slices that rise like equaliser bars. */
export function SliceImage({
  src,
  alt,
  width,
  height,
  slices = 12,
  active = true,
  delay = 0,
  loading = "lazy",
}: SliceImageProps) {
  const overlay = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<string | null>(null);
  const incoming = active && src !== shown ? src : null;

  useEffect(() => {
    const host = overlay.current;
    if (!incoming || !host) return;
    let animation: ReturnType<MotionKit["animate"]> | null = null;
    let cancelled = false;
    const image = new Image();
    image.src = incoming;
    // A picture that fails to decode is still swapped: its alt text remains.
    void image
      .decode()
      .catch(() => {})
      .then(() => {
        if (cancelled) return;
        const kit = loadedMotion();
        const bars = Array.from(host.children) as HTMLElement[];
        if (!kit || !bars.length || prefersReducedMotion()) {
          setShown(incoming);
          return;
        }
        const total = (order.length - 1) * SLICE_GAP + SLICE_TIME;
        const clock = { elapsed: 0 };
        paintSlices(bars, 0, kit.eases.outQuart);
        host.dataset.playing = "";
        animation = kit.animate(clock, {
          elapsed: total,
          duration: total,
          delay,
          ease: "linear",
          onUpdate: () => paintSlices(bars, clock.elapsed, kit.eases.outQuart),
          onComplete: () => setShown(incoming),
        });
      });
    return () => {
      cancelled = true;
      delete host.dataset.playing;
      if (!animation) return;
      animation.cancel();
      // Cut short by another one: it stays, instead of the picture before it.
      setShown(incoming);
    };
  }, [incoming, delay]);

  return (
    <div
      className={styles.frame}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.picture}
        src={shown ?? src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="sync"
        draggable={false}
        data-waiting={shown === null || undefined}
      />
      <div ref={overlay} className={styles.slices} aria-hidden="true">
        {incoming &&
          Array.from({ length: slices }, (_, index) => (
            <span
              key={index}
              className={styles.bar}
              style={{
                left: `${(index / slices) * 100}%`,
                width: `${100 / slices}%`,
              }}
            >
              <span
                className={styles.part}
                style={{
                  width: `${slices * 100}%`,
                  left: `${-index * 100}%`,
                  backgroundImage: `url("${incoming}")`,
                }}
              />
            </span>
          ))}
      </div>
    </div>
  );
}
