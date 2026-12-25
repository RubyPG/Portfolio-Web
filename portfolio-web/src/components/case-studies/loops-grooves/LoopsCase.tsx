"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { loadedMotion } from "@/lib/motion";
import type { CaseStudyProps } from "../index";
import { useReducedMotion } from "./case-motion";
import { MixingDesk } from "./MixingDesk";
import { Opening } from "./Opening";
import { OrderPath } from "./OrderPath";
import { PlayerBar } from "./PlayerBar";
import { Producer } from "./Producer";
import { Product } from "./Product";
import { SystemMap } from "./SystemMap";
import { usePresentation } from "./use-presentation";
import { WithClaude } from "./WithClaude";
import styles from "./LoopsCase.module.css";

const parts = [
  { name: "Portada" },
  { name: "Producto" },
  { name: "Cómo funciona" },
  { name: "Un pedido" },
  { name: "El panel" },
  { name: "Con Claude" },
  { name: "Mis decisiones" },
];
const SYSTEM = 2;
/** Every part but the opening. */
const REST = parts.length - 1;
/** How long the opening takes to settle. */
const ENTRANCE = 1800;
const gestures = ["wheel", "pointerdown", "keydown"];

export default function LoopsCase({ active, onContact }: CaseStudyProps) {
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [added, setAdded] = useState(0);
  const [moves] = useState(() => loadedMotion() !== null);
  const canPlay = !useReducedMotion() && moves;
  const { current, playing, fills, play, stop, jump } = usePresentation(
    root,
    active && canPlay,
  );

  // The opening has the device to itself while it moves. The other parts are
  // built after it, or at the first gesture, one by one: a slow phone never
  // has to build all of them in one frame.
  useEffect(() => {
    if (added === REST) return;
    const addNext = () => setAdded(added + 1);
    const timer = setTimeout(addNext, added || !canPlay ? 80 : ENTRANCE);
    const waiting = new AbortController();
    const options = { signal: waiting.signal, capture: true, passive: true };
    if (!added)
      for (const gesture of gestures)
        window.addEventListener(gesture, addNext, options);
    return () => {
      clearTimeout(timer);
      waiting.abort();
    };
  }, [added, canPlay]);

  /** A button can be pressed before the rest of the parts are there. */
  const complete = () => {
    if (added < REST) flushSync(() => setAdded(REST));
  };
  const start = () => {
    complete();
    play();
  };
  /** Its button leaves the screen: the space key pauses from the one below. */
  const startFromOpening = () => {
    start();
    toggle.current?.focus({ preventScroll: true });
  };
  /** Like any link inside a page, it takes the keyboard along. */
  const showSystem = () => {
    complete();
    root.current
      ?.querySelectorAll<HTMLElement>("[data-case-section]")
      [SYSTEM]?.focus({ preventScroll: true });
    jump(SYSTEM);
  };

  return (
    <div ref={root} className={styles.case}>
      <Opening
        onTour={canPlay ? startFromOpening : undefined}
        onSystem={showSystem}
      />
      {added > 0 && <Product />}
      {added > 1 && <SystemMap />}
      {added > 2 && <OrderPath />}
      {added > 3 && <MixingDesk />}
      {added > 4 && <WithClaude />}
      {added > 5 && <Producer onContact={onContact} />}
      <PlayerBar
        parts={parts}
        current={current}
        playing={playing}
        fills={fills}
        toggle={toggle}
        onToggle={canPlay ? (playing ? stop : start) : undefined}
        onJump={(index) => {
          complete();
          jump(index);
        }}
      />
    </div>
  );
}
