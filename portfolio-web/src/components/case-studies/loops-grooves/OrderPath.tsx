"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { assetPath } from "@/lib/asset-path";
import { loadedMotion } from "@/lib/motion";
import { useInView, useReducedMotion } from "./case-motion";
import { Headline } from "./Headline";
import { buildRoute, stations, type Leg } from "./order-route";
import styles from "./OrderPath.module.css";

const LEG = 820;
const PAUSE = 1500;
/** With Stripe's notice, and without it. */
const routes = [buildRoute(false), buildRoute(true)];
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Point of a leg on the rail; long trips curve over the stations. */
function pointOn(leg: Leg, progress: number, unit: number) {
  const from = (leg.from + 0.5) * unit;
  const to = (leg.to + 0.5) * unit;
  // A lost message stops halfway and drops.
  const travel = leg.lost ? Math.min(progress / 0.6, 1) * 0.5 : progress;
  const drop = leg.lost ? Math.max(0, (progress - 0.6) / 0.4) : 0;
  const rise = leg.over ? 78 : 0;
  return {
    x: from + (to - from) * travel,
    y: -rise * 4 * travel * (1 - travel) + drop ** 2 * 44,
    opacity: 1 - drop,
  };
}

export function OrderPath() {
  const section = useRef<HTMLElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const token = useRef<HTMLSpanElement>(null);
  const trail = useRef<SVGPathElement>(null);
  // Without motion every step is shown at its destination.
  const [moves] = useState(() => loadedMotion() !== null);
  const animated = !useReducedMotion() && moves;
  const [noticeLost, setNoticeLost] = useState(false);
  const [step, setStep] = useState(animated ? 0 : 5);
  const [arrived, setArrived] = useState(!animated);
  const [auto, setAuto] = useState(true);
  // The first trip waits for the section to be on screen.
  const [started, setStarted] = useState(false);
  const inView = useInView(section, "-22% 0px -30% 0px");
  if (inView && !started) setStarted(true);
  const route = routes[Number(noticeLost)];
  const other = routes[Number(!noticeLost)];
  // The ticket only learns what the last finished step has settled.
  const settled = arrived ? route[step] : route[step - 1];
  const holder = route[step].legs[route[step].legs.length - 1].to;

  useLayoutEffect(() => {
    const host = map.current;
    const badge = token.current;
    const path = trail.current;
    if (!host || !badge || !path) return;
    const { legs } = routes[Number(noticeLost)][step];
    const clock = { value: arrived ? legs.length : 0 };
    let unit = host.clientWidth / stations.length;
    const paint = () => {
      const index = Math.min(legs.length - 1, Math.floor(clock.value));
      const leg = legs[index];
      const progress = inOut(Math.min(1, clock.value - index));
      const { x, y, opacity } = pointOn(leg, progress, unit);
      if (badge.textContent !== leg.label) badge.textContent = leg.label;
      const stays = leg.from === leg.to;
      const pulse = stays ? 1 + 0.22 * Math.sin(Math.PI * progress) : 1;
      badge.style.opacity = String(opacity);
      badge.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${pulse})`;
      const line = Array.from({ length: 25 }, (_, i) => {
        const point = pointOn(leg, (progress * i) / 24, unit);
        return `${point.x.toFixed(1)} ${Math.min(0, point.y).toFixed(1)}`;
      });
      path.setAttribute("d", stays ? "" : `M${line.join("L")}`);
    };
    paint();
    const resize = new ResizeObserver(() => {
      unit = host.clientWidth / stations.length;
      paint();
    });
    resize.observe(host);
    const trip =
      started && !arrived
        ? loadedMotion()?.animate(clock, {
            value: legs.length,
            duration: legs.length * LEG,
            ease: "linear",
            onUpdate: paint,
            onComplete: () => setArrived(true),
          })
        : undefined;
    return () => {
      resize.disconnect();
      trip?.cancel();
    };
  }, [step, noticeLost, arrived, started]);

  useEffect(() => {
    if (!animated || !auto || !arrived || !inView) return;
    if (step === route.length - 1) return;
    const timer = setTimeout(() => {
      setArrived(false);
      setStep(step + 1);
    }, PAUSE);
    return () => clearTimeout(timer);
  }, [animated, auto, arrived, inView, step, route.length]);

  const go = (next: number, keepGoing: boolean) => {
    setStarted(true);
    setAuto(keepGoing);
    setArrived(!animated);
    setStep(next);
  };

  return (
    <section
      ref={section}
      className={styles.order}
      aria-labelledby="lng-order"
      data-case-section="pedido"
      data-tour="13500"
    >
      <Headline
        id="lng-order"
        className={styles.title}
        lines={["El precio", "nunca lo dice", "el navegador."]}
        wideLines={["El precio nunca", "lo dice el navegador."]}
      />
      <div className={styles.ticket} aria-hidden="true">
        <p className={styles.product}>
          Soul Starter Kit
          <span>Licencia libre de royalties</span>
        </p>
        <dl>
          <div data-known={Boolean(settled?.ticket.price)}>
            <dt>Precio</dt>
            <dd>{settled?.ticket.price ?? "Sin precio"}</dd>
          </div>
          <div data-known={settled?.ticket.status === "Entregado"}>
            <dt>Estado</dt>
            <dd>{settled?.ticket.status ?? "Sin crear"}</dd>
          </div>
        </dl>
      </div>
      <div ref={map} className={styles.map} aria-hidden="true">
        <svg className={styles.trail}>
          <path ref={trail} />
        </svg>
        <ol className={styles.stations}>
          {stations.map(({ id, name, icon }, index) => (
            <li key={id} data-holding={arrived && holder === index}>
              {icon ? (
                <span
                  className={styles.icon}
                  style={
                    {
                      "--icon": `url("${assetPath(`/icons/stack/${icon}.svg`)}")`,
                    } as CSSProperties
                  }
                />
              ) : (
                <svg viewBox="0 0 24 24" className={styles.browser}>
                  <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
                  <path d="M3 9h18M6.2 6.8h.01M9 6.8h.01" />
                </svg>
              )}
              <span className={styles.name}>{name}</span>
            </li>
          ))}
        </ol>
        <span ref={token} className={styles.token} />
      </div>
      <ol className={styles.steps}>
        {route.map(({ text }, index) => (
          <li key={index}>
            <button
              type="button"
              aria-current={index === step ? "step" : undefined}
              data-done={index < step || undefined}
              onClick={() => go(index, false)}
            >
              <span className={styles.number}>{index + 1}</span>
              <span className={styles.text}>
                <span>{text}</span>
                {other[index].text !== text && <span>{other[index].text}</span>}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.failure}>
        <button
          type="button"
          className={styles.switch}
          role="switch"
          aria-checked={noticeLost}
          onClick={() => {
            setNoticeLost(!noticeLost);
            go(4, true);
          }}
        >
          <span className={styles.track} aria-hidden="true" />
          Perder el aviso de Stripe
        </button>
        <p>
          Pasó de verdad. El 21 de diciembre hice la primera compra con dinero
          real: Stripe cobró y el pedido se quedó pendiente, porque el aviso iba
          a una dirección que ya no existía. Esa misma noche WordPress empezó a
          preguntar.
        </p>
      </div>
    </section>
  );
}
