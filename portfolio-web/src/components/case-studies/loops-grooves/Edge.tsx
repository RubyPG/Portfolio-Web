"use client";

import { useEntrance } from "./case-motion";
import { commitLevel, commits } from "./history";
import styles from "./Edge.module.css";

const bars = commits.slice(-44).map(({ lines }) => commitLevel(lines));

/** The next section arrives as a level meter that fills up from below. */
export function Edge({ className }: { className?: string }) {
  const ref = useEntrance<HTMLDivElement>(
    (kit, host) =>
      kit.createTimeline({ autoplay: false }).add(host.children, {
        translateY: ["104%", "0%"],
        duration: 1000,
        ease: "outExpo",
        delay: kit.stagger(16, { from: "center" }),
      }),
    4,
  );
  return (
    <div
      ref={ref}
      className={`${styles.edge}${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      {bars.map((level, index) => (
        <span key={index} style={{ height: `${18 + level * 82}%` }} />
      ))}
    </div>
  );
}
