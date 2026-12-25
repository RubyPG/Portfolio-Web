"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { assetPath } from "@/lib/asset-path";
import {
  prefersReducedMotion,
  useInView,
  useReducedMotion,
} from "./case-motion";
import { Headline } from "./Headline";
import { Phone } from "./Phone";
import { SliceImage } from "./SliceImage";
import { nextTab } from "./tabs";
import styles from "./Product.module.css";

interface Screen {
  id: string;
  name: string;
  text: string;
  alt: string;
  /** Desktop capture; the phone one shares its name. */
  image?: string;
}

const groups: { name: string; screens: Screen[] }[] = [
  {
    name: "La tienda",
    screens: [
      {
        id: "portada",
        name: "Portada",
        text: "El pack destacado se escucha ahí mismo. Se cambia desde el panel, en cuatro idiomas.",
        alt: "Portada con un pack destacado y su botón de reproducir",
        image: "01-portada",
      },
      {
        id: "catalogo",
        name: "Catálogo",
        text: "Filtros por estilo, tonalidad y BPM. Cada loop se escucha sin salir de la lista.",
        alt: "Catálogo de loops con buscador, filtros y botón de reproducir en cada carátula",
      },
      {
        id: "ficha",
        name: "Ficha",
        text: "Tonalidad, tempo y licencia a la vista. La música sigue sonando al cambiar de página.",
        alt: "Ficha de un loop en modo oscuro, con el reproductor sonando abajo",
      },
      {
        id: "ritmos",
        name: "Caja de ritmos",
        text: "Nueve estilos y cuatro sonidos que genera el navegador. Sin un solo archivo de audio.",
        alt: "Caja de ritmos de dieciséis pasos con bombo, caja, platillo y bajo",
      },
    ],
  },
  {
    name: "El panel",
    screens: [
      {
        id: "resumen",
        name: "Resumen",
        text: "Lo que toca hacer hoy: tareas, mensajes por responder y pedidos en espera.",
        alt: "Resumen del panel con avisos, ventas del mes y productos a la venta",
      },
      {
        id: "estadisticas",
        name: "Estadísticas",
        text: "Ventas por día, y el total frente al periodo anterior. La gráfica también se lee como tabla.",
        alt: "Estadísticas del panel con una gráfica de ventas por día",
      },
      {
        id: "banners",
        name: "Banners",
        text: "Se editan viendo cómo quedan, en ordenador y móvil y en cada idioma.",
        alt: "Editor de un banner de la portada con su vista previa en inglés",
      },
      {
        id: "pedido",
        name: "Pedido",
        text: "Qué se compró, qué licencia se aceptó y cuántas veces se ha descargado.",
        alt: "Ficha de un pedido con sus artículos, su licencia y sus descargas",
      },
      {
        id: "notas",
        name: "Notas",
        text: "Las tareas del equipo, con menciones y avisos.",
        alt: "Notas y tareas del equipo dentro del panel",
      },
    ],
  },
];

const screens = groups.flatMap((group) => group.screens);
const media = "/media/projects/loops-grooves";
const wideImage = ({ id, image }: Screen) =>
  assetPath(image ? `${media}/${image}.webp` : `${media}/caso/${id}.webp`);
const phoneImage = ({ id }: Screen) =>
  assetPath(`${media}/caso/${id}-movil.webp`);

export function Product() {
  const section = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const strip = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const [index, setIndex] = useState(0);
  // The screens go by on their own until the visitor decides otherwise.
  const [chosen, setChosen] = useState<boolean>();
  const still = useReducedMotion();
  const playing = chosen ?? !still;
  const inView = useInView(section, "-25% 0px -25% 0px");
  const [seen, setSeen] = useState(false);
  if (inView && !seen) setSeen(true);
  const current = screens[index];

  const show = (next: number) => {
    setIndex(next);
    // Keep the chosen tab visible inside its own strip on small screens.
    const row = strip.current;
    const tab = tabs.current[next];
    if (row && tab && row.scrollWidth > row.clientWidth)
      row.scrollTo({
        left:
          tab.offsetLeft -
          row.offsetLeft -
          (row.clientWidth - tab.offsetWidth) / 2,
        behavior: prefersReducedMotion() ? "instant" : "smooth",
      });
  };
  const choose = (next: number) => {
    setChosen(false);
    show(next);
  };
  const handleKey = (event: KeyboardEvent) => {
    const next = nextTab(event.key, index, screens.length);
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    tabs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <section
      ref={section}
      className={styles.product}
      aria-labelledby="lng-product"
      data-case-section="producto"
      data-tour="11500"
    >
      <div className={styles.side}>
        <Headline
          id="lng-product"
          className={styles.title}
          lines={["Se escucha,", "se compra", "y se descarga."]}
          wideLines={["Se escucha,", "se compra y", "se descarga."]}
        />
        <div
          ref={strip}
          className={styles.tabs}
          role="tablist"
          aria-label="Pantallas del proyecto"
          onKeyDown={handleKey}
          onFocus={() => setChosen(false)}
        >
          {groups.map((group) => (
            <div key={group.name} className={styles.group} role="presentation">
              <p className={styles.groupName}>{group.name}</p>
              {group.screens.map((screen) => {
                const position = screens.indexOf(screen);
                const selected = position === index;
                return (
                  <button
                    key={screen.id}
                    ref={(node) => {
                      tabs.current[position] = node;
                    }}
                    id={`${baseId}-${screen.id}`}
                    className={styles.tab}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => choose(position)}
                  >
                    {screen.name}
                    {selected && playing && (
                      <span
                        className={styles.timer}
                        data-running={inView}
                        onAnimationEnd={() =>
                          show((index + 1) % screens.length)
                        }
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div
        id={`${baseId}-panel`}
        className={styles.panel}
        role="tabpanel"
        aria-labelledby={`${baseId}-${current.id}`}
      >
        <div className={styles.stage}>
          <div className={styles.screen}>
            <SliceImage
              src={wideImage(current)}
              alt={current.alt}
              width={1600}
              height={1000}
              active={seen}
            />
          </div>
          <Phone className={styles.phone}>
            <SliceImage
              src={phoneImage(current)}
              alt={`${current.name}, en el móvil`}
              width={640}
              height={1385}
              slices={6}
              active={seen}
              delay={140}
            />
          </Phone>
        </div>
        <div className={styles.caption}>
          <div className={styles.texts}>
            {screens.map(({ id, text }) => (
              <p key={id} data-current={id === current.id || undefined}>
                {text}
              </p>
            ))}
          </div>
          <button
            type="button"
            className={styles.pause}
            onClick={() => setChosen(!playing)}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d={
                  playing
                    ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"
                    : "M8 5v14l11-7z"
                }
                fill="currentColor"
              />
            </svg>
            {playing ? "Pausar" : "Pasar las pantallas"}
          </button>
          <p className={styles.note}>Capturas reales con datos de ejemplo.</p>
        </div>
      </div>
    </section>
  );
}
