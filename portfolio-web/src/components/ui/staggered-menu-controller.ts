import type { MotionKit } from "@/lib/motion";

type Phase = "closed" | "opening" | "open" | "closing";
type Timeline = ReturnType<MotionKit["createTimeline"]>;

export interface MenuControllerOptions {
  scope: HTMLElement;
  surface: HTMLElement;
  trigger: HTMLElement;
  reducedMotion: MediaQueryList;
  phase: { current: Phase };
  navigating: { current: boolean };
  latest: {
    current: {
      ready: boolean;
      disabled: boolean;
      onOpenChange(open: boolean): void;
    };
  };
  setPresent(present: boolean): void;
  setOpen(open: boolean): void;
}

export interface MenuController {
  open(): void;
  close(restoreFocus: boolean): Promise<void>;
  dispose(): void;
}

/** Numeric channels owned by the controller; Anime.js tweens them, paint() writes CSS. */
interface Sheet {
  element: HTMLElement;
  x: number; // translateX in %
}
interface Label {
  element: Element;
  y: number; // translateY in %
  rotate: number;
}
interface Fade {
  element: Element;
  y: number; // translateY in px
  opacity: number;
}

const CLOSED = { sheet: 100, labelY: 140, labelRotate: 10, socialY: 25 };

/**
 * Staggered menu choreography (formerly GSAP) on Anime.js timelines.
 * Opening always starts from the closed pose; closing starts from wherever the
 * sheets are, so an interrupted opening reverses smoothly.
 */
export function createMenuController(
  { createTimeline }: Pick<MotionKit, "createTimeline">,
  {
    scope,
    surface,
    trigger,
    reducedMotion,
    phase,
    navigating,
    latest,
    setPresent,
    setOpen,
  }: MenuControllerOptions,
): MenuController {
  const query = <T extends Element = HTMLElement>(
    root: ParentNode,
    selector: string,
  ) => Array.from(root.querySelectorAll<T>(selector) as ArrayLike<T>);

  const sheets: Sheet[] = [...query(scope, "[data-menu-layer]"), surface].map(
    (element) => ({ element, x: CLOSED.sheet }),
  );
  const labels: Label[] = query<Element>(surface, "[data-menu-label]").map(
    (element) => ({
      element,
      y: CLOSED.labelY,
      rotate: CLOSED.labelRotate,
    }),
  );
  const numbers: Fade[] = query<Element>(surface, "[data-menu-number]").map(
    (element) => ({ element, y: 0, opacity: 0 }),
  );
  const socials: Fade[] = query<Element>(surface, "[data-menu-social]").map(
    (element) => ({ element, y: CLOSED.socialY, opacity: 0 }),
  );
  const single = (selector: string) => scope.querySelector(selector);
  const toggleText = { element: single("[data-menu-toggle-text]"), y: 0 };
  const plusH = { element: single("[data-menu-plus-h]"), rotate: 0 };
  const plusV = { element: single("[data-menu-plus-v]"), rotate: 90 };
  const backdrop = { element: single("[data-menu-backdrop]"), opacity: 0 };

  // Remember inline values so dispose() hands the elements back untouched.
  const written = new Map<Element, Map<string, string>>();
  const write = (element: Element | null, property: string, value: string) => {
    if (!element) return;
    const style = (element as HTMLElement).style;
    let original = written.get(element);
    if (!original) written.set(element, (original = new Map()));
    if (!original.has(property))
      original.set(property, style.getPropertyValue(property));
    style.setProperty(property, value);
  };

  const paint = () => {
    for (const sheet of sheets)
      write(sheet.element, "transform", `translateX(${sheet.x}%)`);
    for (const label of labels)
      write(
        label.element,
        "transform",
        `translateY(${label.y}%) rotate(${label.rotate}deg)`,
      );
    for (const number of numbers)
      write(number.element, "opacity", String(number.opacity));
    for (const social of socials) {
      write(social.element, "transform", `translateY(${social.y}px)`);
      write(social.element, "opacity", String(social.opacity));
    }
    write(toggleText.element, "transform", `translateY(${toggleText.y}%)`);
    write(plusH.element, "transform", `rotate(${plusH.rotate}deg)`);
    write(plusV.element, "transform", `rotate(${plusV.rotate}deg)`);
    write(backdrop.element, "opacity", String(backdrop.opacity));
  };

  const resetContent = () => {
    labels.forEach((label) => {
      label.y = CLOSED.labelY;
      label.rotate = CLOSED.labelRotate;
    });
    numbers.forEach((number) => (number.opacity = 0));
    socials.forEach((social) => {
      social.y = CLOSED.socialY;
      social.opacity = 0;
    });
  };
  const openPose = () => {
    sheets.forEach((sheet) => (sheet.x = 0));
    labels.forEach((label) => {
      label.y = 0;
      label.rotate = 0;
    });
    numbers.forEach((number) => (number.opacity = 1));
    socials.forEach((social) => {
      social.y = 0;
      social.opacity = 1;
    });
    plusH.rotate = 45;
    plusV.rotate = -45;
    toggleText.y = -75;
    backdrop.opacity = 1;
  };
  const closedPose = () => {
    sheets.forEach((sheet) => (sheet.x = CLOSED.sheet));
    plusH.rotate = 0;
    plusV.rotate = 90;
    toggleText.y = 0;
    backdrop.opacity = 0;
  };

  let alive = true;
  let animation: Timeline | null = null;
  let finishAnimation: (() => void) | null = null;
  let closePromise: Promise<void> | null = null;
  let resolveClose: (() => void) | null = null;
  let focusFrame = 0;

  const stop = () => {
    animation?.cancel();
    animation = null;
    finishAnimation = null;
  };

  /** Plays a timeline, or jumps to its end pose when motion is reduced. */
  const run = (build: (timeline: Timeline) => void, end: () => void) => {
    const settle = () => {
      animation = null;
      finishAnimation = null;
      end();
    };
    finishAnimation = () => {
      animation?.cancel();
      settle();
    };
    if (reducedMotion.matches) {
      finishAnimation();
      return;
    }
    animation = createTimeline({
      autoplay: false,
      // onRender runs after the children have written their values.
      onRender: paint,
      onComplete: settle,
    });
    build(animation);
    animation.play();
  };

  const focusFirst = () => {
    if (alive && phase.current === "open" && !navigating.current)
      surface.querySelector<HTMLAnchorElement>("[data-menu-link]")?.focus();
  };

  const open = () => {
    if (
      !latest.current.ready ||
      latest.current.disabled ||
      navigating.current ||
      phase.current !== "closed"
    )
      return;
    stop();
    phase.current = "opening";
    setPresent(true);
    setOpen(true);
    latest.current.onOpenChange(true);
    surface.scrollTop = 0;
    resetContent();
    paint();
    run(
      (timeline) => {
        sheets.slice(0, -1).forEach((sheet, index) => {
          timeline.add(
            sheet,
            { x: 0, duration: 500, ease: "outQuint" },
            index * 70,
          );
        });
        timeline.add(
          sheets.at(-1)!,
          { x: 0, duration: 650, ease: "outQuint" },
          150,
        );
        labels.forEach((label, index) =>
          timeline.add(
            label,
            { y: 0, rotate: 0, duration: 700, ease: "outQuint" },
            240 + index * 65,
          ),
        );
        numbers.forEach((number, index) =>
          timeline.add(
            number,
            { opacity: 1, duration: 450, ease: "outQuad" },
            340 + index * 65,
          ),
        );
        socials.forEach((social, index) =>
          timeline.add(
            social,
            { y: 0, opacity: 1, duration: 500, ease: "outQuart" },
            400 + index * 60,
          ),
        );
        timeline
          .add(plusH, { rotate: 45, duration: 500, ease: "outQuint" }, 0)
          .add(plusV, { rotate: -45, duration: 500, ease: "outQuint" }, 0)
          .add(toggleText, { y: -75, duration: 680, ease: "outQuint" }, 0)
          .add(backdrop, { opacity: 1, duration: 300, ease: "outQuad" }, 0);
      },
      () => {
        openPose();
        paint();
        phase.current = "open";
        // React must remove the panel's inert attribute before focus moves.
        cancelAnimationFrame(focusFrame);
        focusFrame = requestAnimationFrame(focusFirst);
      },
    );
  };

  const close = (restoreFocus: boolean): Promise<void> => {
    if (phase.current === "closed") return Promise.resolve();
    if (phase.current === "closing") return closePromise ?? Promise.resolve();
    stop();
    phase.current = "closing";
    setOpen(false);
    closePromise = new Promise<void>((resolve) => {
      resolveClose = resolve;
    });
    const pending = closePromise;
    const duration = 320;
    run(
      (timeline) => {
        sheets.forEach((sheet) =>
          timeline.add(
            sheet,
            { x: CLOSED.sheet, duration, ease: "inQuart" },
            0,
          ),
        );
        timeline
          .add(plusH, { rotate: 0, duration, ease: "inOutQuart" }, 0)
          .add(plusV, { rotate: 90, duration, ease: "inOutQuart" }, 0)
          .add(toggleText, { y: 0, duration, ease: "inOutQuart" }, 0)
          .add(backdrop, { opacity: 0, duration, ease: "outQuad" }, 0);
      },
      () => {
        closedPose();
        resetContent();
        paint();
        phase.current = "closed";
        setPresent(false);
        latest.current.onOpenChange(false);
        if (restoreFocus && alive && !navigating.current)
          trigger.focus({ preventScroll: true });
        resolveClose?.();
        resolveClose = null;
        closePromise = null;
      },
    );
    return pending;
  };

  const preferenceChanged = () => {
    if (reducedMotion.matches) finishAnimation?.();
  };
  const blockBackdropScroll = (event: Event) => {
    if (phase.current !== "closed" && !surface.contains(event.target as Node))
      event.preventDefault();
  };
  const keyboard = (event: KeyboardEvent) => {
    if (phase.current === "closed") return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      void close(true);
    } else if (event.key === "Tab") {
      const focusable = [
        trigger,
        ...surface.querySelectorAll<HTMLElement>(
          "a[href],button:not(:disabled)",
        ),
      ].filter(
        (element) =>
          !element.closest("[inert]") && !element.hasAttribute("disabled"),
      );
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !scope.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !scope.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  paint();
  scope.addEventListener("wheel", blockBackdropScroll, { passive: false });
  scope.addEventListener("touchmove", blockBackdropScroll, { passive: false });
  scope.addEventListener("keydown", keyboard);
  reducedMotion.addEventListener("change", preferenceChanged);

  return {
    open,
    close,
    dispose() {
      alive = false;
      cancelAnimationFrame(focusFrame);
      stop();
      resolveClose?.();
      resolveClose = null;
      scope.removeEventListener("wheel", blockBackdropScroll);
      scope.removeEventListener("touchmove", blockBackdropScroll);
      scope.removeEventListener("keydown", keyboard);
      reducedMotion.removeEventListener("change", preferenceChanged);
      written.forEach((properties, element) => {
        const style = (element as HTMLElement).style;
        properties.forEach((value, property) => {
          if (value) style.setProperty(property, value);
          else style.removeProperty(property);
        });
      });
      written.clear();
    },
  };
}
