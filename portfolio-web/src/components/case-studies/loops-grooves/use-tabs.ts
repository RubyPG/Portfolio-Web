import { useId, useRef, type KeyboardEvent } from "react";
import { nextTab } from "./tabs";

/** The tab pattern: the arrows choose, and the Tab key enters only once. */
export function useTabs(
  index: number,
  count: number,
  choose: (next: number) => void,
  /** A list taller than a phone: the sheet goes along with the chosen tab. */
  tall = false,
) {
  const baseId = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const handleKey = (event: KeyboardEvent) => {
    const next = nextTab(event.key, index, count);
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    const tab = tabs.current[next];
    tab?.focus({ preventScroll: true });
    if (tall) tab?.scrollIntoView({ block: "nearest" });
  };
  return {
    list: { role: "tablist", onKeyDown: handleKey },
    tab: (position: number) => ({
      ref: (node: HTMLButtonElement | null) => {
        tabs.current[position] = node;
      },
      id: `${baseId}-${position}`,
      type: "button" as const,
      role: "tab",
      "aria-selected": position === index,
      "aria-controls": `${baseId}-panel`,
      tabIndex: position === index ? 0 : -1,
      onClick: () => choose(position),
    }),
    panel: {
      id: `${baseId}-panel`,
      role: "tabpanel",
      "aria-labelledby": `${baseId}-${index}`,
    },
  };
}
