"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { CaseStudy } from "@/components/case-studies/CaseStudy";
import { hasCaseStudy } from "@/components/case-studies";
import type { Project } from "@/data/projects";
import { assetPath } from "@/lib/asset-path";
import { isViewportZoomed } from "@/lib/scene-input";
import {
  getProjectCardBackground,
  getProjectCardBackgroundCss,
} from "@/lib/project-card";
import { getProjectPreviewComposition } from "@/lib/project-preview";
import { getProjectMedia } from "@/lib/project-media";
import { loadMotion, loadedMotion, type MotionKit } from "@/lib/motion";
import type { SceneClock } from "@/lib/scene-clock";
import {
  createStyleWriter,
  DETAIL_PLAYBACK,
  measureDetailLayout,
  renderProjectDetail,
} from "./project-detail-motion";
import { ProjectMediaGallery } from "./ProjectMediaGallery";
import styles from "./ProjectDetail.module.css";

export interface ProjectDetailRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ProjectDetailProps {
  project: Project;
  /** Card bounds relative to the containing project section. */
  sourceRect: ProjectDetailRect;
  open: boolean;
  /** Starts in place: its address opened it, there is no card to grow from. */
  settled?: boolean;
  onClose: () => void;
  onEntered?: () => void;
  onExited: () => void;
  /** Leaves the project for the contact section. */
  onContact?: () => void;
}

export function ProjectDetail({
  project,
  sourceRect,
  open,
  settled = false,
  onClose,
  onEntered,
  onExited,
  onContact,
}: ProjectDetailProps) {
  const root = useRef<HTMLElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const wash = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const logoSlot = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const controller = useRef<((open: boolean) => void) | null>(null);
  const styleWriter = useRef<ReturnType<typeof createStyleWriter> | null>(null);
  const progress = useRef(settled ? 1 : 0);
  const leaving = useRef(false);
  const exited = useRef(false);
  const announced = useRef(false);
  const callbacks = useRef({ open, onClose, onEntered, onExited });
  // A project presentation mounts once the sheet is in place, so its own work
  // never competes with the opening animation.
  const presentation = hasCaseStudy(project.slug);
  const [entered, setEntered] = useState(false);
  const sourceWidth = Math.max(1, sourceRect.width);
  const sourceHeight = Math.max(1, sourceRect.height);
  const composition = getProjectPreviewComposition(
    sourceWidth,
    project.preview.width / project.preview.height,
  );
  const sourceLogoSize = composition.logo.width;
  const sourceLogoX = sourceRect.x + composition.logo.x;
  const sourceLogoY = sourceRect.y + composition.logo.y;
  const titleId = `project-detail-${project.slug}`;

  useLayoutEffect(() => {
    callbacks.current = { open, onClose, onEntered, onExited };
  }, [open, onClose, onEntered, onExited]);

  /** Several gestures can ask for it at once, but the sheet leaves once. */
  const requestClose = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    callbacks.current.onClose();
  }, []);

  useLayoutEffect(() => {
    const host = root.current;
    const background = surface.current;
    const backgroundWash = wash.current;
    const image = logo.current;
    const destination = logoSlot.current;
    const copy = content.current;
    const cover = preview.current;
    if (
      !host ||
      !background ||
      !backgroundWash ||
      !image ||
      !destination ||
      !copy ||
      !cover
    )
      return;

    const setReadable = (readable: boolean) => {
      copy.inert = !readable;
      copy.setAttribute("aria-hidden", String(!readable));
      host.dataset.entered = String(readable);
    };
    const arrive = () => {
      setReadable(true);
      setEntered(true);
      // Resizing arrives again, but the focus is already where it belongs.
      if (announced.current) return;
      announced.current = true;
      callbacks.current.onEntered?.();
    };
    const exit = () => {
      if (callbacks.current.open || exited.current) return;
      exited.current = true;
      callbacks.current.onExited();
    };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const showcase = host.parentElement;
    const corners = Array.from(
      showcase?.querySelectorAll<HTMLElement>("[data-project-corner]") ?? [],
    );
    const chrome = Array.from(
      showcase?.querySelectorAll<HTMLElement>("[data-project-chrome]") ?? [],
    );
    // One writer for the detail's lifetime: rebuilding for a new source rect
    // overwrites the same properties instead of flashing back to the CSS
    // defaults (which would hide and blur the focused heading).
    const styles = (styleWriter.current ??= createStyleWriter());

    // Layout is read once per refresh, never on every frame.
    let layout = measureDetailLayout(host, destination);
    const render = (value: number) => {
      progress.current = value;
      renderProjectDetail(styles.write, value, layout, {
        background,
        backgroundWash,
        image,
        copy,
        cover,
        corners,
        chrome,
        source: {
          x: sourceRect.x,
          y: sourceRect.y,
          width: sourceWidth,
          height: sourceHeight,
          logoX: sourceLogoX,
          logoY: sourceLogoY,
          logoSize: sourceLogoSize,
        },
      });
      // A resize can seek to zero silently. Closing is an endpoint state,
      // not dependent on receiving a single completion callback.
      if (!callbacks.current.open && value === 0) {
        setReadable(false);
        exit();
      }
    };

    let clock: SceneClock | null = null;
    let disposed = false;
    const travel = (open: boolean) => {
      const target = open ? 1 : 0;
      if (open) exited.current = false;
      if (!clock || reducedMotion.matches || progress.current === target) {
        // Keep the clock in step so a later refresh cannot rewind the pose.
        clock?.progress(target, true);
        render(target);
        if (open && callbacks.current.open) arrive();
        return;
      }
      if (open) clock.play();
      else clock.reverse();
    };
    controller.current = travel;

    render(progress.current);
    setReadable(progress.current === 1 && callbacks.current.open);
    const begin = (kit: MotionKit | null) => {
      if (disposed) return;
      if (kit)
        clock = kit
          .createSceneClock({
            duration: DETAIL_PLAYBACK,
            onUpdate: render,
            onComplete: () => {
              if (callbacks.current.open) arrive();
            },
            onReverseComplete: () => {
              setReadable(false);
              exit();
            },
          })
          .progress(progress.current, true);
      if (callbacks.current.open) travel(true);
      else if (progress.current > 0) travel(false);
      else exit();
    };
    const kit = loadedMotion();
    if (kit) begin(kit);
    else void loadMotion().then(begin, () => begin(null));

    const refresh = () => {
      layout = measureDetailLayout(host, destination);
      render(progress.current);
    };
    let refreshFrame = 0;
    const scheduleRefresh = () => {
      if (disposed || refreshFrame) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;
        if (!disposed) refresh();
      });
    };
    const resize = new ResizeObserver(scheduleRefresh);
    resize.observe(host);
    resize.observe(destination);
    const heading = destination.parentElement;
    if (heading) resize.observe(heading);
    // Font metrics can move the logo within an unchanged viewport.
    document.fonts.ready.then(scheduleRefresh, scheduleRefresh);
    document.fonts.addEventListener("loadingdone", scheduleRefresh);
    const updateMotionPreference = () => {
      if (reducedMotion.matches) travel(callbacks.current.open);
    };
    reducedMotion.addEventListener("change", updateMotionPreference);

    return () => {
      disposed = true;
      if (controller.current === travel) controller.current = null;
      clock?.kill();
      cancelAnimationFrame(refreshFrame);
      resize.disconnect();
      document.fonts.removeEventListener("loadingdone", scheduleRefresh);
      reducedMotion.removeEventListener("change", updateMotionPreference);
    };
  }, [
    project.slug,
    sourceRect.x,
    sourceRect.y,
    sourceWidth,
    sourceHeight,
    sourceLogoX,
    sourceLogoY,
    sourceLogoSize,
  ]);

  // Hand inline styles back to their owners, like a reverted timeline.
  useLayoutEffect(() => () => styleWriter.current?.restore(), []);

  useLayoutEffect(() => {
    const copy = content.current;
    if (!copy) return;
    leaving.current = !open;
    if (!open) {
      announced.current = false;
      copy.inert = true;
      copy.setAttribute("aria-hidden", "true");
      if (progress.current === 0) {
        if (!exited.current) {
          exited.current = true;
          callbacks.current.onExited();
        }
        return;
      }
    }
    controller.current?.(open);
  }, [open]);

  useEffect(() => {
    const host = root.current;
    const scroller = body.current;
    if (!host || !scroller) return;
    let lastWheelAt = 0;
    let wheelStartedAtTop = false;
    let wheelDistance = 0;
    let touchStart: {
      identifier: number;
      x: number;
      y: number;
      atTop: boolean;
    } | null = null;

    const handleKey = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        host.closest("[inert]") ||
        document.fullscreenElement
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      requestClose();
    };
    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || isViewportZoomed()) {
        lastWheelAt = performance.now();
        wheelStartedAtTop = false;
        wheelDistance = 0;
        return;
      }
      event.stopPropagation();
      if (progress.current < 0.999 || !callbacks.current.open) {
        event.preventDefault();
        return;
      }
      const now = performance.now();
      if (now - lastWheelAt > 180) {
        wheelStartedAtTop = scroller.scrollTop <= 1;
        wheelDistance = 0;
      }
      lastWheelAt = now;
      if (event.deltaY >= 0 || !wheelStartedAtTop) {
        wheelDistance = 0;
        return;
      }
      const delta =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 320 : 1);
      wheelDistance -= delta;
      if (scroller.scrollTop <= 1 && wheelDistance > 24) {
        event.preventDefault();
        requestClose();
      }
    };
    const handleTouchStart = (event: TouchEvent) => {
      if (
        event.touches.length !== 1 ||
        isViewportZoomed() ||
        (event.target instanceof Element && event.target.closest("video"))
      ) {
        touchStart = null;
        return;
      }
      const touch = event.touches[0];
      touchStart = touch
        ? {
            identifier: touch.identifier,
            x: touch.clientX,
            y: touch.clientY,
            atTop: scroller.scrollTop <= 1,
          }
        : null;
    };
    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1 || isViewportZoomed()) {
        touchStart = null;
        return;
      }
      const touch = event.touches[0];
      if (
        !touch ||
        !touchStart?.atTop ||
        touch.identifier !== touchStart.identifier ||
        progress.current < 0.999
      )
        return;
      const down = touch.clientY - touchStart.y;
      const sideways = Math.abs(touch.clientX - touchStart.x);
      if (down > 36 && down > sideways && scroller.scrollTop <= 1) {
        event.preventDefault();
        event.stopPropagation();
        requestClose();
      }
    };
    const handleTouchEnd = () => {
      touchStart = null;
    };

    window.addEventListener("keydown", handleKey, true);
    host.addEventListener("wheel", handleWheel, { passive: false });
    host.addEventListener("touchstart", handleTouchStart, { passive: true });
    host.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", handleTouchEnd);
    return () => {
      window.removeEventListener("keydown", handleKey, true);
      host.removeEventListener("wheel", handleWheel);
      host.removeEventListener("touchstart", handleTouchStart);
      host.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [requestClose]);

  return (
    <section
      ref={root}
      id="inline-project-detail"
      className={styles.panel}
      aria-labelledby={titleId}
      data-project-detail={project.slug}
      data-presentation={presentation || undefined}
    >
      <div
        ref={surface}
        className={styles.surface}
        aria-hidden="true"
        style={{
          width: sourceWidth,
          height: sourceHeight,
          transform: `translate(${sourceRect.x}px, ${sourceRect.y}px)`,
          background: getProjectCardBackgroundCss(
            getProjectCardBackground(project.slug),
          ),
        }}
      >
        <div ref={wash} className={styles.wash} />
      </div>
      <div
        ref={logo}
        className={styles.logo}
        aria-hidden="true"
        style={{
          width: sourceLogoSize,
          height: sourceLogoSize,
          transform: `translate(${sourceLogoX}px, ${sourceLogoY}px)`,
        }}
      >
        {/* The original vector stays independent from the expanding surface. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.image} alt="" draggable={false} />
      </div>
      <div
        ref={preview}
        className={styles.preview}
        aria-hidden="true"
        style={{
          width: sourceWidth,
          height: sourceHeight,
          transform: `translate(${sourceRect.x}px, ${sourceRect.y}px)`,
        }}
      >
        <div
          className={styles.previewInterior}
          style={{
            left: composition.interior.x,
            top: composition.interior.y,
            width: composition.interior.width,
            height: composition.interior.height,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.preview.src}
          alt=""
          draggable={false}
          style={{
            left: composition.media.x,
            top: composition.media.y,
            width: composition.media.width,
            height: composition.media.height,
          }}
          onError={({ currentTarget }) => {
            const placeholder = assetPath(
              "/images/projects/capturas/sin-captura.svg",
            );
            if (currentTarget.getAttribute("src") !== placeholder)
              currentTarget.src = placeholder;
          }}
        />
      </div>
      <div ref={content} className={styles.content} inert aria-hidden="true">
        <div className={styles.bar}>
          <nav
            className={styles.navigation}
            aria-label="Navegación del proyecto"
          >
            <button
              className={styles.back}
              type="button"
              onClick={requestClose}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5m7 7-7-7 7-7" />
              </svg>
              <span>Volver a proyectos</span>
            </button>
          </nav>
          <header className={styles.header}>
            <div
              ref={logoSlot}
              className={styles.logoSlot}
              aria-hidden="true"
            />
            <h2 id={titleId} tabIndex={-1} data-detail-heading>
              {project.title}
            </h2>
          </header>
          {project.website && (
            <a
              className={styles.visit}
              href={project.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Visitar web</span>
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17 17 7M8.5 7H17v8.5" />
              </svg>
              <span className="sr-only">
                {" "}
                de {project.title} (se abre en otra pestaña)
              </span>
            </a>
          )}
        </div>
        <div ref={body} className={styles.body} data-detail-scroll tabIndex={0}>
          {presentation ? (
            entered && (
              <CaseStudy
                project={project}
                active={open}
                onContact={onContact}
              />
            )
          ) : (
            <div className={styles.layout}>
              <ProjectMediaGallery
                key={project.slug}
                title={project.title}
                logo={project.image}
                items={getProjectMedia(project.slug)}
                active={open}
              />
              <div className={styles.overview}>
                <p className={styles.description}>{project.description}</p>
                <p className={styles.contribution}>{project.contribution}</p>
                {project.technologies.length > 0 && (
                  <ul className={styles.technologies} aria-label="Tecnologías">
                    {project.technologies.map((technology) => (
                      <li key={technology}>{technology}</li>
                    ))}
                  </ul>
                )}
                {project.detailNote && (
                  <div className={styles.draft}>
                    <p className={styles.draftLabel}>Texto de prueba</p>
                    <p>{project.detailNote}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
