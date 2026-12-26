"use client";

import { useEntrance } from "./case-motion";
import { Headline } from "./Headline";
import { Screens } from "./Screens";
import styles from "./Opening.module.css";

interface OpeningProps {
  onTour?: () => void;
  onSystem: () => void;
}

export function Opening({ onTour, onSystem }: OpeningProps) {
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

  return (
    <section
      className={styles.opening}
      aria-labelledby="lng-opening"
      data-case-section="portada"
      data-tour="8400"
    >
      <div className={styles.side}>
        <Headline
          id="lng-opening"
          className={styles.title}
          lines={["Se escucha,", "se compra y", "se descarga."]}
        />
        <div ref={copy} className={styles.copy}>
          <p className={styles.lead}>
            Una tienda de música hecha a medida, en cuatro idiomas: la web, los
            pagos y el panel para llevarla.
          </p>
          <p className={styles.roles}>
            La he dirigido yo de principio a fin, con Claude Code.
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
            <button type="button" className={styles.jump} onClick={onSystem}>
              Ver cómo funciona
            </button>
          </div>
        </div>
      </div>
      <Screens />
    </section>
  );
}
