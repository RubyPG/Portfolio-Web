import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { loadedMotion, type MotionKit } from "@/lib/motion";
import { useInView, useReducedMotion } from "./case-motion";
import { poseAt, reachedAt, settle, type Score } from "./signal";
import type { StringsHandle } from "./Strings";

export type PlayState = "playing" | "paused" | "ended";

/** How long a node glows after a signal reaches it. */
const GLOW = 460;

interface Options {
  /** It stays at the end instead of going on to the next score. */
  once?: boolean;
  /** Draws whatever else the graph moves. */
  onPaint?: (score: Score, elapsed: number) => void;
}

/**
 * Plays the scores of a graph one after another while it is on screen, until
 * the visitor chooses one. Without motion, each one is shown complete.
 */
export function useScores(
  scores: readonly Score[],
  { once = scores.length === 1, onPaint }: Options = {},
) {
  const map = useRef<HTMLDivElement>(null);
  const strings = useRef<StringsHandle>(null);
  /** An optional line that fills up as the score goes by. */
  const bar = useRef<HTMLSpanElement>(null);
  const trip = useRef<ReturnType<MotionKit["animate"]> | null>(null);
  const [moves] = useState(() => loadedMotion() !== null);
  const animated = !useReducedMotion() && moves;
  // On small screens the route of an order stays pinned to the top edge.
  const inView = useInView(map, "0px 0px -25% 0px");
  /** What is played, and a number that changes to play it again. */
  const [cue, setCue] = useState({
    index: 0,
    from: 0,
    to: scores[0].duration,
    take: 0,
  });
  /** How far each one got: with motion back, it goes on from there. */
  const reached = useRef({ cue, elapsed: cue.from });
  const [started, setStarted] = useState(0);
  const [finished, setFinished] = useState(0);
  const [auto, setAuto] = useState(!once);
  const [state, setState] = useState<PlayState>("playing");
  const { index } = cue;
  const score = scores[index];
  const running = animated && inView && state === "playing";

  const countStarted = (time: number) =>
    score.beats.filter(({ start }) => start <= time).length;
  const countFinished = (time: number) =>
    score.beats.filter(({ end }) => end <= time).length;

  const start = (next: number, from = 0, to = scores[next].duration) => {
    const { beats } = scores[next];
    setCue({ index: next, from, to, take: cue.take + 1 });
    setStarted(beats.filter(({ start }) => start <= from).length);
    setFinished(beats.filter(({ end }) => end <= from).length);
    setState("playing");
  };
  const finish = useEffectEvent(() => {
    if (auto) start((index + 1) % scores.length);
    else setState("ended");
  });
  const paintRest = useEffectEvent((elapsed: number) =>
    onPaint?.(score, elapsed),
  );
  const count = useEffectEvent((elapsed: number) => {
    setStarted(countStarted(elapsed));
    setFinished(countFinished(elapsed));
  });

  useLayoutEffect(() => {
    const host = map.current;
    if (!host) return;
    const nodes = [...host.querySelectorAll<HTMLElement>("[data-node]")];
    const before = reached.current.cue === cue && reached.current.elapsed;
    const clock = { elapsed: animated ? before || cue.from : cue.to };
    const paint = (still = !animated) => {
      const { elapsed } = clock;
      if (animated) reached.current = { cue, elapsed };
      strings.current?.paint((link) => {
        const pose = poseAt(score, link, elapsed);
        return still ? settle(pose) : pose;
      });
      for (const node of nodes) {
        const lit = reachedAt(score, node.dataset.node!, elapsed);
        node.toggleAttribute("data-lit", lit !== undefined);
        node.toggleAttribute(
          "data-live",
          animated && lit !== undefined && elapsed - lit < GLOW,
        );
      }
      if (bar.current)
        bar.current.style.transform = `scaleX(${elapsed / score.duration})`;
      paintRest(elapsed);
    };
    paint();
    if (!animated) return;
    trip.current = loadedMotion()!.animate(clock, {
      elapsed: cue.to,
      duration: cue.to - clock.elapsed,
      ease: "linear",
      // On faster screens, more strings per second look the same.
      frameRate: 120,
      autoplay: false,
      onUpdate: () => {
        paint();
        count(clock.elapsed);
      },
      // It never stops with a string halfway through its swing.
      onComplete: () => {
        paint(true);
        finish();
      },
    });
    return () => {
      trip.current?.cancel();
      trip.current = null;
    };
  }, [cue, score, animated]);

  useEffect(() => {
    if (running) trip.current?.play();
    else trip.current?.pause();
  }, [running, cue]);

  return {
    map,
    strings,
    bar,
    index,
    /** How many signals have left, and how many have arrived. */
    started: animated ? started : countStarted(cue.to),
    finished: animated ? finished : countFinished(cue.to),
    state,
    animated,
    /** The visitor picks a score, or a part of it: it plays once and stays. */
    choose: (next: number, from?: number, to?: number) => {
      setAuto(false);
      start(next, from, to);
    },
    /** The one playing is the last one that plays by itself. */
    settle: () => setAuto(false),
    toggle: () => {
      if (state === "ended") start(index);
      else setState(state === "playing" ? "paused" : "playing");
    },
  };
}
