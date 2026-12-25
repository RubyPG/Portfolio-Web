"use client";

import { useId, useRef, useLayoutEffect } from "react";
import type { Ref } from "react";
import { loadMotion, loadedMotion, type MotionKit } from "@/lib/motion";
import { assetPath } from "@/lib/asset-path";
import { DitherVeil } from "@/components/ui/DitherVeil";
import type { DitherVeilHandle } from "@/components/ui/DitherVeil";
import {
  PatternWaves,
  type PatternWavesHandle,
} from "@/components/ui/PatternWaves";
import styles from "./Hero.module.css";

export function Hero({
  ready = true,
  portrait = true,
  portraitRef,
  backgroundRef,
}: {
  ready?: boolean;
  /** Its picture weighs more than the rest of the page: it can come later. */
  portrait?: boolean;
  portraitRef?: Ref<DitherVeilHandle>;
  backgroundRef?: Ref<PatternWavesHandle>;
}) {
  const hero = useRef<HTMLElement>(null);
  const portraitFilterId = useId();

  useLayoutEffect(() => {
    if (!ready || window.scrollY > 8 || !hero.current) return;
    const container = hero.current;
    const media = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let timeline: ReturnType<MotionKit["createTimeline"]> | undefined;
    let createTimeline: MotionKit["createTimeline"] | undefined;
    let disposed = false;
    const run = () => {
      timeline?.revert();
      timeline = undefined;
      if (!media.matches || !createTimeline) return;
      const layer = (name: string) =>
        container.querySelector<HTMLElement>(`[data-hero-enter="${name}"]`)!;
      timeline = createTimeline({
        defaults: { duration: 1200, ease: "outCubic" },
      })
        .add(
          container.querySelector("[data-hero-background]")!,
          { opacity: [0, 1], duration: 1000 },
          0,
        )
        .add(layer("portrait"), { opacity: [0, 1], duration: 1000 }, 0)
        .add(
          layer("fullstack"),
          { translateX: [-container.clientWidth, 0], opacity: [0, 1] },
          0,
        )
        .add(
          layer("developer"),
          { translateX: [container.clientWidth, 0], opacity: [0, 1] },
          150,
        )
        .add(
          layer("signature"),
          { translateY: [100, 0], opacity: [0, 1], duration: 900 },
          600,
        );
    };
    // Preloaded by the intro. If the chunk arrives late, the composition is
    // already visible: keep it still instead of hiding and replaying it.
    const kit = loadedMotion();
    if (kit) {
      createTimeline = kit.createTimeline;
      run();
    } else
      void loadMotion().then(
        (late) => {
          if (!disposed) createTimeline = late.createTimeline;
        },
        () => {},
      );
    media.addEventListener("change", run);
    return () => {
      disposed = true;
      media.removeEventListener("change", run);
      timeline?.revert();
    };
  }, [ready]);

  return (
    <section
      ref={hero}
      id="inicio"
      className={styles.hero}
      aria-labelledby="hero-title"
      data-hero
    >
      <div
        className={styles.background}
        data-hero-background
        aria-hidden="true"
      >
        <PatternWaves ref={backgroundRef} active={false} />
      </div>
      <svg className={styles.filters} width="0" height="0" aria-hidden="true">
        <defs>
          <filter
            id={portraitFilterId}
            x="-2%"
            y="-2%"
            width="104%"
            height="104%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              in="SourceAlpha"
              stdDeviation="0.65"
              result="softAlpha"
            />
            <feComposite in="SourceGraphic" in2="softAlpha" operator="in" />
          </filter>
        </defs>
      </svg>
      {/* One document heading; the split display words below are decorative. */}
      <h1 id="hero-title" className={styles.visuallyHidden}>
        RubenPG, Fullstack Developer
      </h1>
      <div className={styles.composition}>
        <p
          className={`${styles.title} ${styles.fullstack}`}
          data-hero-layer="fullstack"
          aria-hidden="true"
        >
          <span className={styles.enter} data-hero-enter="fullstack">
            FULLSTACK
          </span>
        </p>
        <div
          className={styles.portrait}
          data-hero-layer="portrait"
          style={{ filter: `url(#${portraitFilterId})` }}
        >
          {portrait && (
            <DitherVeil
              ref={portraitRef}
              className={styles.portraitContent}
              data-hero-enter="portrait"
              src={assetPath("/images/ruben-hero.webp")}
              alt="Retrato de Rubén"
              width={1086}
              height={1448}
            />
          )}
        </div>
        <p
          className={`${styles.title} ${styles.developer}`}
          data-hero-layer="developer"
          aria-hidden="true"
        >
          <span className={styles.enter} data-hero-enter="developer">
            DEVELOPER
          </span>
        </p>
        <p
          className={styles.signature}
          data-hero-layer="signature"
          aria-hidden="true"
        >
          <span className={styles.enter} data-hero-enter="signature">
            RubenPG
          </span>
        </p>
      </div>
    </section>
  );
}
