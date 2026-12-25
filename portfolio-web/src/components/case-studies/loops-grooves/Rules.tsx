"use client";

import { useId, useRef, useState } from "react";
import { useEntrance } from "./case-motion";
import { Headline } from "./Headline";
import { nextTab } from "./tabs";
import styles from "./Rules.module.css";

/** Literal excerpts of files that Claude reads or runs in this project. */
const files = [
  {
    name: "AGENTS.md",
    role: "Lo que necesita mi permiso",
    lines: [
      "**Push a `main`**: no hagas push, PR ni merge sin el OK explícito de Rubén.",
      "",
      "Las claves de WooCommerce y Stripe nunca llegan al navegador ni a un commit.",
      "El precio lo pone siempre WordPress, nunca el navegador.",
      "",
      "**Al terminar** un cambio que afecte al estado del proyecto, actualiza el relevo de `contexto-actual.md`: qué cambió, qué se comprobó y qué queda pendiente.",
    ],
  },
  {
    name: "verificacion/SKILL.md",
    role: "Cuándo algo está terminado",
    lines: [
      "Una tarea no está terminada porque el código esté escrito.",
      "Está terminada cuando hay evidencia de que funciona.",
      "",
      "No uses «debería funcionar» ni «probablemente».",
      "No desactives tests, reglas de lint ni checks para conseguir un verde.",
    ],
  },
  {
    name: "revisor.md",
    role: "Quién revisa el trabajo",
    lines: [
      "Revisor de código independiente y de solo lectura.",
      "disallowedTools: Edit, Write, NotebookEdit, Agent",
      "",
      "Revisas cambios ajenos con ojos frescos:",
      "no asumas que el autor tenía razón.",
    ],
  },
  {
    name: "guardian.mjs",
    role: "Lo que se frena antes de ejecutarse",
    lines: [
      "// Comandos que nunca debe ejecutar un agente.",
      "'ejecutar un script descargado de internet'",
      "'leer un archivo de credenciales'",
      "",
      "// Comandos legítimos pero destructivos o irreversibles: el usuario decide.",
      "'borrado recursivo'",
      "'push forzado reescribe el historial remoto'",
    ],
  },
  {
    name: "0024-pagos-con-stripe-en-la-web.md",
    role: "Por qué se hizo así",
    lines: [
      "Quién da el pedido por pagado",
      "",
      "1. El navegador, al terminar. Se puede falsear, y se pierde si se cierra la pestaña.",
      "2. Solo el webhook. Es lo que recomienda Stripe, pero si está mal configurado se cobra y no se entrega.",
      "3. **El webhook y, además, una consulta de WordPress a Stripe** mientras la página de gracias espera.",
    ],
  },
];

const write = (lines: string[]) =>
  lines.map((line, index) =>
    line ? <p key={index}>{line}</p> : <br key={index} />,
  );

function Excerpt({ lines }: { lines: string[] }) {
  const ref = useEntrance<HTMLDivElement>(
    (kit, host) =>
      kit.createTimeline({ autoplay: false }).add(host.children, {
        translateX: [-14, 0],
        opacity: [0, 1],
        duration: 420,
        ease: "outCubic",
        delay: kit.stagger(55),
      }),
    0,
  );
  return (
    <div ref={ref} className={styles.excerpt}>
      {write(lines)}
    </div>
  );
}

export function Rules() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const file = files[index];
  return (
    <div className={styles.rules} data-tour="7000">
      <div className={styles.intro}>
        <Headline
          level={4}
          className={styles.title}
          lines={["Las normas", "están escritas."]}
          wideLines={["Las normas están escritas."]}
        />
        <p>
          Cada sesión empieza leyendo lo mismo. Así el resultado no depende de
          que me acuerde de pedirlo bien.
        </p>
      </div>
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Archivos de trabajo"
        onKeyDown={(event) => {
          const next = nextTab(event.key, index, files.length);
          if (next === undefined) return;
          event.preventDefault();
          setIndex(next);
          tabs.current[next]?.focus({ preventScroll: true });
        }}
      >
        {files.map(({ name, role }, position) => (
          <button
            key={name}
            ref={(node) => {
              tabs.current[position] = node;
            }}
            id={`${baseId}-${position}`}
            type="button"
            role="tab"
            aria-selected={position === index}
            aria-controls={`${baseId}-panel`}
            tabIndex={position === index ? 0 : -1}
            onClick={() => setIndex(position)}
          >
            <span>{role}</span>
            <code>{name}</code>
          </button>
        ))}
      </div>
      <div
        id={`${baseId}-panel`}
        className={styles.panel}
        role="tabpanel"
        aria-labelledby={`${baseId}-${index}`}
      >
        <Excerpt key={file.name} lines={file.lines} />
        {files.map(({ name, lines }) => (
          <div key={name} className={styles.excerpt} data-room>
            {write(lines)}
          </div>
        ))}
      </div>
      <p className={styles.plugin}>
        Lo de la tienda está en su repositorio. Lo que sirve para cualquier
        proyecto viaja en un plugin mío para Claude Code: cuatro skills, tres
        subagentes y dos hooks.
      </p>
    </div>
  );
}
