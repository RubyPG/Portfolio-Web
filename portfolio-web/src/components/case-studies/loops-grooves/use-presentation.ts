import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type RefObject,
} from "react";
import { loadedMotion, type MotionKit } from "@/lib/motion";
import { findScroller, prefersReducedMotion } from "./case-motion";
import {
  nextStop,
  planTour,
  stopFor,
  tripPosition,
  tripStop,
  type Trip,
} from "./tour";

const scrollKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

/** Whether the visitor goes their own way instead of using the player. */
function takesOver(event: Event) {
  if (event.type === "wheel") return true;
  if (event instanceof KeyboardEvent && scrollKeys.has(event.key)) return true;
  if ((event.target as Element).closest?.("[data-player]")) return false;
  return !(event instanceof KeyboardEvent) || event.key === " ";
}

/**
 * Moves the sheet through the presentation, by itself or part by part, and
 * reports where it is. Any gesture of the visitor stops it.
 */
export function usePresentation(
  root: RefObject<HTMLElement | null>,
  canPlay: boolean,
) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const fills = useRef<(HTMLElement | null)[]>([]);
  const trip = useRef<ReturnType<MotionKit["animate"]> | null>(null);
  /** The block on show, so that a sheet of another size goes on from it. */
  const showing = useRef(0);

  const stop = useCallback(() => {
    trip.current?.cancel();
    trip.current = null;
    setPlaying(false);
  }, []);

  const travel = (plan: Trip, first = 0, onEnd?: () => void) => {
    const kit = loadedMotion();
    const scroller = findScroller(root.current);
    trip.current?.cancel();
    trip.current = null;
    if (!scroller || !plan.legs.length) return onEnd?.();
    if (!kit || prefersReducedMotion()) {
      scroller.scrollTop = tripPosition(plan, plan.duration);
      return onEnd?.();
    }
    const clock = { elapsed: 0 };
    trip.current = kit.animate(clock, {
      elapsed: plan.duration,
      duration: plan.duration,
      ease: "linear",
      onUpdate: () => {
        scroller.scrollTop = tripPosition(plan, clock.elapsed);
        showing.current = first + tripStop(plan, clock.elapsed);
      },
      onComplete: () => {
        trip.current = null;
        onEnd?.();
      },
    });
  };

  const findBlocks = () => [
    ...(root.current?.querySelectorAll<HTMLElement>("[data-tour]") ?? []),
  ];

  /** Plays from a given block, or from the one on screen. */
  const play = (from?: number) => {
    const scroller = findScroller(root.current);
    if (!scroller) return;
    const { top } = scroller.getBoundingClientRect();
    const bar = root.current?.querySelector<HTMLElement>("[data-player]");
    const stage = scroller.clientHeight - (bar?.offsetHeight ?? 0);
    const stops = findBlocks().map((block) => {
      const box = block.getBoundingClientRect();
      return stopFor(
        box.top - top + scroller.scrollTop,
        box.height,
        stage,
        Number(block.dataset.tour),
        Number.parseFloat(getComputedStyle(block).scrollMarginTop),
      );
    });
    const first = from ?? nextStop(stops, scroller.scrollTop, stage);
    setPlaying(true);
    travel(planTour(stops.slice(first), scroller.scrollTop), first, () =>
      setPlaying(false),
    );
  };

  const jump = (index: number) => {
    const scroller = findScroller(root.current);
    const part = root.current?.querySelectorAll<HTMLElement>(
      "[data-case-section]",
    )[index];
    if (!scroller || !part) return;
    // Like the tracks of a record: choosing one while it plays goes on.
    if (playing)
      return play(findBlocks().findIndex((block) => part.contains(block)));
    const top =
      part.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    travel(planTour([{ from: top, to: top, hold: 0 }], scroller.scrollTop));
  };

  const adapt = useEffectEvent(() => {
    if (playing) play(showing.current);
  });

  useEffect(() => {
    const host = root.current;
    const scroller = findScroller(host);
    if (!host || !scroller) return;
    let tops: number[] = [];
    let end = 0;
    let frame = 0;
    let size = "";
    const paint = () => {
      frame = 0;
      const position = scroller.scrollTop;
      let index = 0;
      tops.forEach((top, part) => {
        const next = tops[part + 1] ?? Math.max(top + 1, end);
        const progress = Math.min(
          1,
          Math.max(0, (position - top) / (next - top)),
        );
        const fill = fills.current[part];
        if (fill) fill.style.transform = `scaleX(${progress})`;
        if (position >= top - scroller.clientHeight * 0.4) index = part;
      });
      setCurrent(index);
    };
    const request = () => {
      frame ||= requestAnimationFrame(paint);
    };
    const measure = () => {
      const { top } = scroller.getBoundingClientRect();
      tops = [...host.querySelectorAll<HTMLElement>("[data-case-section]")].map(
        (part) => part.getBoundingClientRect().top - top + scroller.scrollTop,
      );
      end = scroller.scrollHeight - scroller.clientHeight;
      request();
      // A turned phone or a resized window moves every block of the tour.
      const last = size;
      size = `${scroller.clientWidth} ${scroller.clientHeight}`;
      if (last && last !== size) adapt();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(host);
    resize.observe(scroller);
    scroller.addEventListener("scroll", request, { passive: true });
    // On the window: opening the menu, outside the sheet, also stops it.
    const gestures = ["wheel", "pointerdown", "keydown", "focusin"] as const;
    const options = { capture: true, passive: true };
    const follow = (event: Event) => {
      if (trip.current && takesOver(event)) stop();
    };
    for (const gesture of gestures)
      window.addEventListener(gesture, follow, options);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      scroller.removeEventListener("scroll", request);
      for (const gesture of gestures)
        window.removeEventListener(gesture, follow, options);
    };
  }, [root, stop]);

  useEffect(() => {
    if (!canPlay) return;
    return stop;
  }, [canPlay, stop]);

  return { current, playing, fills, play, stop, jump };
}
