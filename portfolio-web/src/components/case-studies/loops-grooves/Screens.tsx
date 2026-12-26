"use client";

import { useRef, useState } from "react";
import { assetPath } from "@/lib/asset-path";
import {
  prefersReducedMotion,
  useEntrance,
  useInView,
  useMedia,
  useReducedMotion,
} from "./case-motion";
import { Phone } from "./Phone";
import { PlayButton } from "./PlayButton";
import { SliceImage } from "./SliceImage";
import { useTabs } from "./use-tabs";
import styles from "./Screens.module.css";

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

/** The shop and its panel, screen by screen. */
export function Screens() {
  const host = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // The screens go by on their own until the visitor decides otherwise.
  const [chosen, setChosen] = useState<boolean>();
  const still = useReducedMotion();
  const playing = chosen ?? !still;
  const inView = useInView(host, "-25% 0px -25% 0px");
  // A phone only gets the pictures of a phone.
  const wide = useMedia("(min-width: 700px)");
  const stage = useEntrance<HTMLDivElement>(
    (kit, host) =>
      kit.createTimeline({ autoplay: false }).add(
        host.lastElementChild!,
        {
          translateY: ["34%", "0%"],
          opacity: { from: 0, to: 1, duration: 260, ease: "linear" },
          duration: 1100,
          ease: "outExpo",
        },
        420,
      ),
    // On a phone only its top is in sight at first: it invites to go on.
    0,
  );
  const current = screens[index];

  const show = (next: number) => {
    setIndex(next);
    // Keep the chosen tab visible inside its own strip on small screens.
    const row = strip.current;
    const tab = row?.querySelectorAll<HTMLElement>('[role="tab"]')[next];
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
  const { list, tab, panel } = useTabs(index, screens.length, choose);

  return (
    <div ref={host} className={styles.screens}>
      <div
        {...list}
        ref={strip}
        className={styles.tabs}
        aria-label="Pantallas del proyecto"
        onFocus={() => setChosen(false)}
      >
        {groups.map((group) => (
          <div key={group.name} className={styles.group} role="presentation">
            <p className={styles.groupName}>{group.name}</p>
            {group.screens.map((screen) => {
              const position = screens.indexOf(screen);
              return (
                <button
                  key={screen.id}
                  className={styles.tab}
                  {...tab(position)}
                >
                  {screen.name}
                  {position === index && playing && (
                    <span
                      className={styles.timer}
                      data-running={inView}
                      onAnimationEnd={() => show((index + 1) % screens.length)}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div {...panel} className={styles.panel}>
        <div ref={stage} className={styles.stage}>
          {wide && (
            <div className={styles.screen}>
              <SliceImage
                src={wideImage(current)}
                alt={current.alt}
                width={1600}
                height={1000}
                loading="eager"
              />
            </div>
          )}
          <Phone className={styles.phone}>
            <SliceImage
              src={phoneImage(current)}
              alt={wide ? `${current.name}, en el móvil` : current.alt}
              width={640}
              height={1385}
              slices={6}
              delay={140}
              loading="eager"
            />
          </Phone>
        </div>
        <div className={styles.texts}>
          {screens.map(({ id, text }) => (
            <p key={id} data-current={id === current.id || undefined}>
              {text}
            </p>
          ))}
        </div>
        <div className={styles.play}>
          <PlayButton
            state={playing ? "playing" : "paused"}
            onToggle={() => setChosen(!playing)}
          />
        </div>
        <p className={styles.note}>Capturas reales con datos de ejemplo.</p>
      </div>
    </div>
  );
}
