import { PROJECT_CARD_RADIUS } from "@/lib/project-card";

/** Length of the segment table below, in timeline milliseconds. */
export const DETAIL_DURATION = 800;
/**
 * Real playback time. The former GSAP version was configured at 0.8 s but
 * played in about 0.6 s in the browser; Rubén chose to keep that feel.
 */
export const DETAIL_PLAYBACK = 600;

export interface DetailLayout {
  width: number;
  height: number;
  slot: { x: number; y: number; width: number; height: number };
}

export interface DetailElements {
  background: HTMLElement;
  backgroundWash: HTMLElement;
  image: HTMLElement;
  copy: HTMLElement;
  cover: HTMLElement;
  corners: HTMLElement[];
  chrome: HTMLElement[];
  source: {
    x: number;
    y: number;
    width: number;
    height: number;
    logoX: number;
    logoY: number;
    logoSize: number;
  };
}

type Write = (element: HTMLElement, property: string, value: string) => void;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
// Rounded to 1/1000 px: enough for sub-pixel motion, without float noise in CSS.
const round = (value: number) => Math.round(value * 1000) / 1000;
const mix = (from: number, to: number, amount: number) =>
  round(from + (to - from) * amount);
// Power curves equivalent to the former GSAP power2/power3 eases.
const easeIn = (power: number) => (t: number) => t ** power;
const easeOut = (power: number) => (t: number) => 1 - (1 - t) ** power;
const easeInOut = (power: number) => (t: number) =>
  t < 0.5 ? (2 * t) ** power / 2 : 1 - (2 - 2 * t) ** power / 2;
const inOutQuart = easeInOut(4);
const inOutCubic = easeInOut(3);
const outCubic = easeOut(3);
const inCubic = easeIn(3);

/** Local progress of a segment that starts and lasts the given milliseconds. */
const segment = (
  progress: number,
  start: number,
  duration: number,
  ease: (t: number) => number,
) => ease(clamp((progress * DETAIL_DURATION - start) / duration));

export function measureDetailLayout(
  host: HTMLElement,
  destination: HTMLElement,
): DetailLayout {
  const hostRect = host.getBoundingClientRect();
  const slotRect = destination.getBoundingClientRect();
  return {
    width: host.clientWidth,
    height: host.clientHeight,
    slot: {
      x: slotRect.left - hostRect.left,
      y: slotRect.top - hostRect.top,
      width: slotRect.width,
      height: slotRect.height,
    },
  };
}

const fade = (write: Write, element: HTMLElement, opacity: number) => {
  write(element, "opacity", String(opacity));
  write(element, "visibility", opacity === 0 ? "hidden" : "inherit");
};

/**
 * Pure pose of the detail at a given progress (0 = card, 1 = full page).
 * Same segments and curves as the former GSAP timeline, so reversing time
 * plays the exact closing path.
 */
export function renderProjectDetail(
  write: Write,
  progress: number,
  layout: DetailLayout,
  {
    background,
    backgroundWash,
    image,
    copy,
    cover,
    corners,
    chrome,
    source,
  }: DetailElements,
) {
  const expand = segment(progress, 0, 800, inOutQuart);
  write(
    background,
    "transform",
    `translate(${mix(source.x, 0, expand)}px, ${mix(source.y, 0, expand)}px) ` +
      `scale(${mix(1, layout.width / source.width, expand)}, ${mix(1, layout.height / source.height, expand)})`,
  );
  write(
    background,
    "border-radius",
    `${mix(PROJECT_CARD_RADIUS, 0, expand)}px`,
  );
  write(
    image,
    "transform",
    `translate(${mix(source.logoX, layout.slot.x, expand)}px, ${mix(source.logoY, layout.slot.y, expand)}px) ` +
      `scale(${mix(1, layout.slot.width / source.logoSize, expand)}, ${mix(1, layout.slot.height / source.logoSize, expand)})`,
  );
  write(
    backgroundWash,
    "opacity",
    String(0.96 * segment(progress, 240, 520, inOutCubic)),
  );
  fade(write, copy, segment(progress, 480, 320, outCubic));
  // Keep the same corner logo visible throughout the surface expansion.
  fade(write, cover, 1 - segment(progress, 0, 360, inOutCubic));

  // The four corner groups leave independently; their parent wrappers remain
  // owned by LandingStory, so returning to the Hero still scrubs.
  const leave = segment(progress, 0, 380, inCubic);
  for (const corner of corners) {
    const direction = corner.dataset.projectCorner;
    const horizontal = direction === "left" || direction === "right";
    const sign = direction === "left" || direction === "up" ? -1 : 1;
    const percent = round(sign * 110 * leave);
    const pixels = round(
      sign * 0.07 * leave * (horizontal ? layout.width : layout.height),
    );
    write(
      corner,
      "transform",
      horizontal
        ? `translate(${percent}%, 0%) translate(${pixels}px, 0px)`
        : `translate(0%, ${percent}%) translate(0px, ${pixels}px)`,
    );
    fade(write, corner, 1 - leave);
  }
  const backdrop = String(1 - segment(progress, 0, 300, inCubic));
  for (const element of chrome)
    write(element, "--chrome-backdrop-opacity", backdrop);
}

/** Inline style writes that can be handed back exactly, like a reverted timeline. */
export function createStyleWriter() {
  const originals = new Map<
    HTMLElement,
    Map<string, { value: string; priority: string }>
  >();
  return {
    write(element: HTMLElement, property: string, value: string) {
      let saved = originals.get(element);
      if (!saved) originals.set(element, (saved = new Map()));
      if (!saved.has(property))
        saved.set(property, {
          value: element.style.getPropertyValue(property),
          priority: element.style.getPropertyPriority(property),
        });
      element.style.setProperty(property, value);
    },
    restore() {
      originals.forEach((saved, element) =>
        saved.forEach(({ value, priority }, property) => {
          if (value) element.style.setProperty(property, value, priority);
          else element.style.removeProperty(property);
        }),
      );
      originals.clear();
    },
  };
}
