"use client";

import { assetPath } from "@/lib/asset-path";
import { useEntrance } from "./case-motion";
import { CommitWave } from "./CommitWave";
import { Headline } from "./Headline";
import { Phone } from "./Phone";
import { SliceImage } from "./SliceImage";
import styles from "./Opening.module.css";

interface OpeningProps {
  onTour?: () => void;
  onMethod: () => void;
}

export function Opening({ onTour, onMethod }: OpeningProps) {
  const copy = useEntrance<HTMLDivElement>((kit, host) =>
    kit.createTimeline({ autoplay: false }).add(
      host.children,
      {
        translateY: [18, 0],
        opacity: [0, 1],
        duration: 700,
        ease: "outCubic",
        delay: kit.stagger(90),
      },
      420,
    ),
  );
  const phone = useEntrance<HTMLDivElement>(
    (kit, host) =>
      kit.createTimeline({ autoplay: false }).add(
        host,
        {
          translateY: ["46%", "0%"],
          rotate: [9, 4],
          opacity: { from: 0, to: 1, duration: 260, ease: "linear" },
          duration: 1100,
          ease: "outExpo",
        },
        620,
      ),
    // On a phone its top is already in sight: it invites to go on.
    0,
  );

  return (
    <section
      className={styles.opening}
      aria-labelledby="lng-opening"
      data-case-section="portada"
      data-tour="5200"
    >
      <Headline
        id="lng-opening"
        className={styles.title}
        lines={["Una tienda", "rehecha en", "12 días."]}
        wideLines={["Una tienda rehecha", "en 12 días."]}
      />
      <div ref={copy} className={styles.copy}>
        <p className={styles.lead}>
          Vende música para descargar. Se escucha antes de pagar, cobra dentro
          de la web, habla cuatro idiomas y se gestiona desde su propio panel.
        </p>
        <p className={styles.roles}>
          El código lo escribe Claude. El plan, las decisiones y el visto bueno
          son míos.
        </p>
        <div className={styles.actions}>
          {onTour && (
            <button type="button" className={styles.play} onClick={onTour}>
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
              </svg>
              Reproducir la presentación
            </button>
          )}
          <button type="button" className={styles.jump} onClick={onMethod}>
            Cómo trabajo con Claude
          </button>
        </div>
      </div>
      <div className={styles.stage}>
        <div className={styles.screen}>
          <SliceImage
            src={assetPath("/media/projects/loops-grooves/01-portada.webp")}
            alt="Portada de Loops n’ Grooves: «Escúchalo. Hazlo tuyo.», con un pack destacado que se puede escuchar y comprar"
            width={1600}
            height={1000}
            delay={260}
            loading="eager"
          />
        </div>
        <Phone ref={phone} className={styles.phone}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={assetPath(
              "/media/projects/loops-grooves/caso/ficha-movil.webp",
            )}
            alt="Ficha de un loop en el móvil, en modo oscuro y sonando"
            width={640}
            height={1385}
            draggable={false}
          />
        </Phone>
      </div>
      <div className={styles.base}>
        <CommitWave delay={120} />
        <p className={styles.caption}>
          176 commits, del 13 al 24 de diciembre de 2026. Cada barra es uno: más
          alta, más líneas.
        </p>
      </div>
    </section>
  );
}
