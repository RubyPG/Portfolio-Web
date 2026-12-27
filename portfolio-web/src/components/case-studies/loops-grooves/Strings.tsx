"use client";

import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react";
import {
  isSettled,
  measure,
  placeOn,
  trace,
  travel,
  type Box,
  type Curve,
  type Line,
  type Pose,
} from "./signal";
import styles from "./Strings.module.css";

export interface StringLink {
  from: string;
  to: string;
  /** Its shape, from one node to the other. */
  curve: (a: Box, b: Box, at: (node: string) => Box) => Curve;
  /** It only shows while something crosses it. */
  hidden?: boolean;
}

type PoseOf = (link: StringLink) => Pose | undefined;

export interface StringsHandle {
  /** Draws every string; those without a pose are at rest. */
  paint(poseOf: PoseOf): void;
}

/** Where a node is inside its graph, whatever is moving it at the moment. */
function boxOf(node: HTMLElement, host: HTMLElement): Box {
  const { offsetWidth: width, offsetHeight: height } = node;
  let x = width / 2;
  let y = height / 2;
  for (
    let box: HTMLElement | null = node;
    box && box !== host;
    box = box.offsetParent as HTMLElement | null
  ) {
    x += box.offsetLeft;
    y += box.offsetTop;
  }
  return { x, y, width, height };
}

/**
 * The strings of a graph. They join the `data-node` elements of their parent,
 * wherever its styles put them, and follow them when it changes size.
 */
export function Strings({
  ref,
  links,
}: {
  ref: Ref<StringsHandle>;
  links: readonly StringLink[];
}) {
  const drawing = useRef<SVGSVGElement>(null);
  const painter = useRef<StringsHandle["paint"]>(() => {});
  useImperativeHandle(
    ref,
    () => ({ paint: (poseOf) => painter.current(poseOf) }),
    [],
  );

  useLayoutEffect(() => {
    const host = drawing.current?.parentElement;
    if (!drawing.current || !host) return;
    const [rests, lits, heads] = [...drawing.current.children].map(
      (group) => [...group.children] as SVGElement[],
    );
    let lines: Line[] = [];
    /** What each string shows already, to write only what changes. */
    let shown: string[] = [];
    let last: PoseOf = () => undefined;

    const draw = (index: number) => {
      const link = links[index];
      const line = lines[index];
      const pose = last(link);
      const settled = !pose || isSettled(pose, line);
      const state = settled ? `${Boolean(pose)} ${pose?.lost}` : "";
      if (state && state === shown[index]) return;
      shown[index] = state;

      const moving = settled ? undefined : pose;
      const { reach, drop } = travel(pose ?? { head: 0 });
      const [from, to] = pose?.reverse ? [1 - reach, 1] : [0, reach];
      const stretch = (start: number, end: number) =>
        start < end ? trace(line, moving, start, end) : "";
      const lit = lits[index];
      lit.setAttribute("d", stretch(from, to));
      lit.style.opacity = String(1 - drop);
      // What is lit hides the string, unless it falls off or goes out.
      const rest = rests[index];
      rest.setAttribute(
        "d",
        settled || pose?.lost
          ? stretch(0, 1)
          : pose?.reverse
            ? stretch(0, from)
            : stretch(to, 1),
      );
      rest.toggleAttribute("data-cut", Boolean(pose?.lost));
      const travelling = Boolean(pose) && pose!.head < 1;
      heads[index].toggleAttribute("data-on", travelling);
      if (!travelling) return;
      const { x, y } = placeOn(line, pose!.reverse ? 1 - reach : reach);
      heads[index].setAttribute(
        "transform",
        `translate(${x.toFixed(1)} ${(y + drop ** 2 * 60).toFixed(1)})`,
      );
      heads[index].style.opacity = String(1 - drop);
    };
    const paint = (poseOf: PoseOf) => {
      last = poseOf;
      links.forEach((_, index) => draw(index));
    };
    const fit = () => {
      const places = new Map(
        [...host.querySelectorAll<HTMLElement>("[data-node]")].map((node) => [
          node.dataset.node!,
          boxOf(node, host),
        ]),
      );
      const at = (node: string) => places.get(node)!;
      lines = links.map(({ from, to, curve }) =>
        measure(curve(at(from), at(to), at)),
      );
      shown = [];
      paint(last);
    };
    fit();
    painter.current = paint;
    const observer = new ResizeObserver(fit);
    observer.observe(host);
    return () => {
      observer.disconnect();
      painter.current = () => {};
    };
  }, [links]);

  const each = links.map(({ from, to, hidden }) => ({
    key: `${from}-${to}`,
    hidden,
  }));
  return (
    <svg ref={drawing} className={styles.strings} aria-hidden="true">
      <g className={styles.rests}>
        {each.map(({ key, hidden }) => (
          <path key={key} data-hidden={hidden} />
        ))}
      </g>
      <g className={styles.lits}>
        {each.map(({ key }) => (
          <path key={key} />
        ))}
      </g>
      <g className={styles.heads}>
        {each.map(({ key }) => (
          <g key={key}>
            <circle r="15" />
            <circle r="6" />
          </g>
        ))}
      </g>
    </svg>
  );
}
