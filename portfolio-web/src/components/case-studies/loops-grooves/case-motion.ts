"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { loadedMotion, type MotionKit } from "@/lib/motion";

export type CaseTimeline = ReturnType<MotionKit["createTimeline"]>;

/** Whether a media query matches, followed while the presentation is open. */
export function useMedia(query: string) {
  const watch = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(watch, () => window.matchMedia(query).matches);
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export const prefersReducedMotion = () =>
  window.matchMedia(REDUCED_MOTION).matches;

export const useReducedMotion = () => useMedia(REDUCED_MOTION);

/** The sheet scrolls inside its own element, not the document. */
export const findScroller = (element: Element | null) =>
  element?.closest<HTMLElement>("[data-detail-scroll]") ?? null;

/** Runs once, when the element rises above the lower part of the sheet. */
export function whenSeen(
  element: Element,
  callback: () => void,
  bottomMargin = 18,
) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      callback();
    },
    {
      root: findScroller(element),
      rootMargin: `0px 0px -${bottomMargin}% 0px`,
    },
  );
  observer.observe(element);
  return () => observer.disconnect();
}

/**
 * A one-shot entrance. The section takes its opening pose before paint and
 * plays when it is first seen. With reduced motion, or if the motion chunk is
 * missing, the markup keeps its final pose.
 */
export function useEntrance<T extends HTMLElement>(
  build: (kit: MotionKit, host: T) => CaseTimeline,
  bottomMargin?: number,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const latest = useRef(build);
  const still = useReducedMotion();
  useLayoutEffect(() => {
    const host = ref.current;
    const kit = loadedMotion();
    if (!host || !kit || still) return;
    const timeline = latest.current(kit, host);
    timeline.init();
    const forget = whenSeen(host, () => timeline.play(), bottomMargin);
    return () => {
      forget();
      timeline.revert();
    };
  }, [bottomMargin, still]);
  return ref;
}

/** Whether an element is on screen now, measured against the sheet. */
export function useInView(
  ref: RefObject<HTMLElement | null>,
  margin = "-30% 0px -30% 0px",
) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { root: findScroller(host), rootMargin: margin },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [ref, margin]);
  return inView;
}
