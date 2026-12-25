"use client";

import { useEntrance } from "./case-motion";
import styles from "./Headline.module.css";

interface HeadlineProps {
  id?: string;
  lines: readonly string[];
  /** Another way to break the same words when there is room for longer lines. */
  wideLines?: readonly string[];
  className?: string;
  level?: 3 | 4;
}

/** The font has no capital-height form of the opening question mark. */
export const Capitals = ({ children }: { children: string }) => (
  <>
    {children.startsWith("¿") && <span className={styles.raised}>¿</span>}
    {children.replace("¿", "")}
  </>
);

/** A title whose lines rise out of their own baseline when it is reached. */
export function Headline({
  id,
  lines,
  wideLines,
  className,
  level = 3,
}: HeadlineProps) {
  const ref = useEntrance<HTMLHeadingElement>((kit, host) => {
    const timeline = kit.createTimeline({ autoplay: false });
    for (const group of host.children)
      timeline.add(
        group.querySelectorAll<HTMLElement>("[data-line]"),
        {
          translateY: ["130%", "0%"],
          duration: 950,
          ease: "outExpo",
          delay: kit.stagger(90),
        },
        0,
      );
    return timeline;
  });
  const Tag = level === 3 ? "h3" : "h4";
  const render = (group: readonly string[], variant?: "narrow" | "wide") => (
    <span className={styles.group} data-variant={variant}>
      {group.map((line) => (
        <span key={line} className={styles.line}>
          <span className={styles.inner} data-line>
            <Capitals>{line}</Capitals>{" "}
          </span>
        </span>
      ))}
    </span>
  );
  return (
    <Tag
      ref={ref}
      id={id}
      className={`${styles.headline}${className ? ` ${className}` : ""}`}
    >
      {render(lines, wideLines && "narrow")}
      {wideLines && render(wideLines, "wide")}
    </Tag>
  );
}
