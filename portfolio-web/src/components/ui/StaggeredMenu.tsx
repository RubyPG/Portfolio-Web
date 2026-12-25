"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { contactChannels } from "@/config/contact";
import { loadMotion } from "@/lib/motion";
import { homePath } from "@/lib/project-address";
import {
  createMenuController,
  type MenuController,
} from "./staggered-menu-controller";
import styles from "./StaggeredMenu.module.css";

export type MenuSection = "hero" | "projects" | "stack" | "about" | "contact";

export interface StaggeredMenuProps {
  ready?: boolean;
  disabled?: boolean;
  currentSection?: string;
  onNavigate(section: MenuSection): Promise<void>;
  onOpenChange(open: boolean): void;
}

const items: { section: MenuSection; label: string; anchor: string }[] = [
  { section: "hero", label: "Inicio", anchor: "inicio" },
  { section: "projects", label: "Proyectos", anchor: "proyectos" },
  { section: "stack", label: "Mi stack", anchor: "stack" },
  { section: "about", label: "Sobre mí", anchor: "sobre-mi" },
  { section: "contact", label: "Contacto", anchor: "contacto" },
];

/** Adapted from the supplied React Bits StaggeredMenu. See LICENSE-react-bits.md.
 * Keeps the staggered colored sheets, clipped rotating labels, rolling toggle
 * and morphing plus; scene navigation remains owned by LandingStory.
 */
export function StaggeredMenu({
  ready = true,
  disabled = false,
  currentSection = "hero",
  onNavigate,
  onOpenChange,
}: StaggeredMenuProps) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const controls = useRef<MenuController | null>(null);
  const phase = useRef<"closed" | "opening" | "open" | "closing">("closed");
  const navigating = useRef(false);
  const latest = useRef({ ready, disabled, onNavigate, onOpenChange });
  const [open, setOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const panelId = useId();

  useEffect(() => {
    latest.current = { ready, disabled, onNavigate, onOpenChange };
  }, [ready, disabled, onNavigate, onOpenChange]);

  useEffect(() => {
    if (!ready) return;
    const scope = root.current!;
    const surface = panel.current!;
    const trigger = button.current!;
    let disposed = false;
    let controller: ReturnType<typeof createMenuController> | null = null;
    // The intro preloads Anime.js; until it arrives the toggle stays inert.
    void loadMotion().then(
      (kit) => {
        if (disposed) return;
        controller = createMenuController(kit, {
          scope,
          surface,
          trigger,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),
          phase,
          navigating,
          latest,
          setPresent,
          setOpen,
        });
        controls.current = controller;
      },
      () => {},
    );
    return () => {
      disposed = true;
      controller?.dispose();
      if (controls.current === controller) controls.current = null;
    };
  }, [ready]);

  const navigate = async (
    event: MouseEvent<HTMLAnchorElement>,
    section: MenuSection,
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    if (navigating.current || disabled) return;
    navigating.current = true;
    try {
      await Promise.all([controls.current?.close(false), onNavigate(section)]);
    } finally {
      navigating.current = false;
    }
  };

  return (
    <div
      ref={root}
      className={styles.root}
      data-site-menu
      data-open={present || undefined}
      hidden={!ready}
      role={present ? "dialog" : undefined}
      aria-modal={present || undefined}
      aria-label={present ? "Navegación principal" : undefined}
    >
      <div
        className={styles.backdrop}
        data-menu-backdrop
        aria-hidden="true"
        onClick={() => {
          void controls.current?.close(true);
        }}
      />
      <div className={styles.preLayers} aria-hidden="true">
        <div className={`${styles.preLayer} ${styles.jade}`} data-menu-layer />
        <div
          className={`${styles.preLayer} ${styles.sangria}`}
          data-menu-layer
        />
      </div>
      <button
        ref={button}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        disabled={disabled && !present}
        onClick={() => {
          if (phase.current === "closed") controls.current?.open();
          else void controls.current?.close(true);
        }}
      >
        <span className={styles.textWindow} aria-hidden="true">
          <span className={styles.textRoll} data-menu-toggle-text>
            {["Menú", "Cerrar", "Menú", "Cerrar"].map((label, index) => (
              <span key={index}>{label}</span>
            ))}
          </span>
        </span>
        <span className={styles.icon} aria-hidden="true">
          <span data-menu-plus-h />
          <span data-menu-plus-v />
        </span>
      </button>
      <aside
        ref={panel}
        id={panelId}
        className={styles.panel}
        aria-hidden={!present}
        inert={!open}
      >
        <nav aria-label="Secciones del portfolio">
          <ol className={styles.list}>
            {items.map((item, index) => (
              <li key={item.section} className={styles.item}>
                <a
                  href={`${homePath}#${item.anchor}`}
                  className={styles.link}
                  data-menu-link
                  aria-current={
                    currentSection === item.section ? "location" : undefined
                  }
                  onClick={(event) => {
                    void navigate(event, item.section);
                  }}
                >
                  <span className={styles.label} data-menu-label>
                    {item.label}
                  </span>
                  <span
                    className={styles.number}
                    data-menu-number
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <footer className={styles.footer}>
          <span className={styles.signature} data-menu-social>
            RubenPG
          </span>
          <div className={styles.socials}>
            <a
              href={contactChannels.github}
              target="_blank"
              rel="noopener noreferrer"
              data-menu-social
            >
              GitHub ↗
            </a>
            <a href={`mailto:${contactChannels.email}`} data-menu-social>
              Escríbeme ↗
            </a>
          </div>
        </footer>
      </aside>
    </div>
  );
}
