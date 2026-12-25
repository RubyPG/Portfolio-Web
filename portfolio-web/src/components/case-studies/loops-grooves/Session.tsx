"use client";

import { useEffect, useRef, useState } from "react";
import CallChip, { type CallChipProps } from "@/components/ui/CallChip";
import { prefersReducedMotion, whenSeen } from "./case-motion";
import { Headline } from "./Headline";
import styles from "./Session.module.css";

interface Turn {
  who: "ruben" | "claude";
  text: string;
  calls?: Pick<CallChipProps, "icon" | "name" | "argument">[];
  /** Late frames out of every hundred once this turn is done. */
  late?: number;
}

/** The session of 24 December, shortened. Figures from the project's notes. */
const turns: Turn[] = [
  {
    who: "ruben",
    text: "Que vaya fluida en cualquier dispositivo. Cero tirones, y sin romper nada.",
  },
  {
    who: "claude",
    calls: [
      { icon: "search", name: "medir", argument: "scroll de la portada" },
    ],
    text: "Al bajar, hasta 35 de cada 100 fotogramas llegan tarde. En un móvil simulado, la página se para 0,9 segundos.",
    late: 35,
  },
  {
    who: "ruben",
    text: "Las animaciones de la portada sobran. Deja solo la franja azul.",
  },
  {
    who: "claude",
    calls: [
      { icon: "edit", name: "editar", argument: "portada" },
      { icon: "terminal", name: "probar", argument: "159 pruebas" },
      { icon: "search", name: "medir", argument: "scroll de la portada" },
    ],
    text: "Bajan a 1 o 2 de cada 100. Me falta probarla en un móvil real, en Safari y en Firefox.",
    late: 2,
  },
  { who: "ruben", text: "Sí, publícalo. Y quita también la franja." },
  {
    who: "claude",
    calls: [
      { icon: "edit", name: "editar", argument: "franja" },
      { icon: "terminal", name: "probar", argument: "159 pruebas" },
      { icon: "search", name: "medir", argument: "scroll de la portada" },
    ],
    text: "Menos de 1 de cada 100.",
    late: 0,
  },
  { who: "ruben", text: "Sí, publícalo." },
  {
    who: "claude",
    calls: [{ icon: "terminal", name: "publicar", argument: "la tienda" }],
    text: "Publicada.",
  },
];

const CALL_TIME = 620;

function TurnItem({ turn, onDone }: { turn: Turn; onDone: () => void }) {
  const item = useRef<HTMLLIElement>(null);
  const finish = useRef(onDone);
  const calls = turn.calls ?? [];
  // -1 waits off screen, then one call at a time, then the answer.
  const [stage, setStage] = useState(() =>
    prefersReducedMotion() ? calls.length : -1,
  );
  const done = stage >= calls.length;

  useEffect(() => {
    if (stage !== -1 || !item.current) return;
    return whenSeen(item.current, () => setStage(0), 24);
  }, [stage]);
  useEffect(() => {
    if (stage < 0 || done) return;
    const timer = setTimeout(() => setStage(stage + 1), CALL_TIME);
    return () => clearTimeout(timer);
  }, [stage, done]);
  useEffect(() => {
    if (done) finish.current();
  }, [done]);

  return (
    <li
      ref={item}
      className={styles[turn.who]}
      data-seen={stage >= 0 || undefined}
      data-done={done || undefined}
    >
      <span className={styles.name}>
        {turn.who === "ruben" ? "Rubén" : "Claude"}
      </span>
      {calls.length > 0 && (
        <span className={styles.calls} aria-hidden="true">
          {calls.map((call, index) => (
            <CallChip
              key={call.name}
              {...call}
              status={
                index < stage ? "done" : index === stage ? "running" : "idle"
              }
              expectedMs={CALL_TIME}
              size={36}
              radius={18}
              color="#dbe9fb"
              surfaceColor="#0d356b"
              progressColor="#9cc8ff"
              progressOpacity={0.24}
              doneColor="#9cc8ff"
              showTimer={false}
            />
          ))}
        </span>
      )}
      <p>{turn.text}</p>
    </li>
  );
}

const figures: Record<number, string> = {
  35: "35",
  2: "2",
  0: "< 1",
};

/** One hundred frames as bars: the late ones have fallen. */
function FrameMeter({ late }: { late: number }) {
  return (
    <div className={styles.meter}>
      <p className={styles.reading}>
        <span className={styles.figure}>{figures[late]}</span>
        <span>de cada 100 fotogramas llegan tarde, como mucho</span>
      </p>
      <div className={styles.frames} aria-hidden="true">
        {Array.from({ length: 100 }, (_, index) => (
          <span
            key={index}
            data-late={index < late || undefined}
            style={{ transitionDelay: `${(index % 35) * 14}ms` }}
          />
        ))}
      </div>
      <p className={styles.source}>
        Medido en Chrome con la tienda de pruebas, bajando por la portada.
      </p>
    </div>
  );
}

export function Session() {
  // Turns can end out of order: the meter shows the furthest measurement.
  const [reached, setReached] = useState(0);
  const { late = 35 } =
    turns.slice(0, reached + 1).findLast((turn) => "late" in turn) ?? {};
  return (
    <div className={styles.session} data-tour="15000">
      <div className={styles.side}>
        <Headline
          level={4}
          className={styles.title}
          lines={["Una sesión real,", "resumida."]}
        />
        <FrameMeter late={late} />
      </div>
      <ol className={styles.turns}>
        {turns.map((turn, index) => (
          <TurnItem
            key={index}
            turn={turn}
            onDone={() => setReached((last) => Math.max(last, index))}
          />
        ))}
      </ol>
    </div>
  );
}
