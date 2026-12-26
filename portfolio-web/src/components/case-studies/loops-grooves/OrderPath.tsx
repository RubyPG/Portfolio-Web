"use client";

import { useRef, type CSSProperties } from "react";
import { assetPath } from "@/lib/asset-path";
import { Headline } from "./Headline";
import { buildRoute, stations } from "./order-route";
import { PlayButton } from "./PlayButton";
import {
  compose,
  over,
  poseAt,
  spanOf,
  straight,
  travel,
  type Score,
} from "./signal";
import { Strings, type StringLink } from "./Strings";
import { useScores } from "./use-scores";
import styles from "./OrderPath.module.css";

/** With Stripe's notice, and without it. */
const routes = [buildRoute(false), buildRoute(true)];
const scores = routes.map((route) =>
  compose(
    route.map(({ legs }) => legs),
    { chord: true },
  ),
);
/** The step in which Stripe's notice may be lost. */
const NOTICE = 4;

const RISE = 78;
/** Trips that skip a station go over the rail, and only show when made. */
const skips = [
  ["browser", "stripe"],
  ["wordpress", "browser"],
].map<StringLink>(([from, to]) => ({
  from,
  to,
  hidden: true,
  curve: (a, b) => over(a, b, RISE),
}));
const links: StringLink[] = [
  ...stations.slice(1).map(({ id }, index) => ({
    from: stations[index].id,
    to: id,
    curve: straight,
  })),
  ...skips,
];
const placeOf = (station: string) =>
  ((stations.findIndex(({ id }) => id === station) + 0.5) * 100) /
  stations.length;

export function OrderPath() {
  const token = useRef<HTMLSpanElement>(null);
  /** What travels goes along with its signal, in hundredths of the map. */
  const paintToken = (score: Score, elapsed: number) => {
    const badge = token.current;
    if (!badge) return;
    const beat =
      score.beats.findLast(({ start }) => start <= elapsed) ?? score.beats[0];
    const { from, to, label = "" } = beat;
    const time = (elapsed - beat.start) / (beat.end - beat.start);
    const { reach, drop } = travel({
      head: 0,
      ...(from === to ? undefined : poseAt(score, beat, elapsed)),
    });
    const skip = skips.some((link) => link.from === from && link.to === to);
    const x = placeOf(from) + (placeOf(to) - placeOf(from)) * reach;
    const y = drop ** 2 * 44 - (skip ? RISE * 4 * reach * (1 - reach) : 0);
    const pulse =
      from === to && time > 0 && time < 1 ? Math.sin(Math.PI * time) : 0;
    if (badge.textContent !== label) badge.textContent = label;
    badge.style.opacity = String(1 - drop);
    // At the first and last stations it stops short of the screen's edge.
    badge.style.transform = `translate(clamp(50% - 12px, ${x.toFixed(2)}cqw, 100cqw + 12px - 50%), ${y.toFixed(1)}px) translate(-50%, -50%) scale(${1 + 0.24 * pulse})`;
  };
  const {
    map,
    strings,
    index: variant,
    started,
    finished,
    state,
    animated,
    choose,
    toggle,
  } = useScores(scores, { once: true, onPaint: paintToken });

  const { beats } = scores[variant];
  const route = routes[variant];
  const other = routes[1 - variant];
  const step = beats[Math.max(1, started) - 1].step;
  // The ticket only learns what the steps already complete have settled.
  const pending = beats[finished]?.step ?? route.length;
  const { price, status } = route[pending - 1]?.ticket ?? {};
  const holder = started === finished ? beats[finished - 1]?.to : undefined;

  return (
    <section
      className={styles.order}
      aria-labelledby="lng-order"
      data-case-section="pedido"
      data-tour="14500"
    >
      <Headline
        id="lng-order"
        className={styles.title}
        lines={["Cada pago se", "verifica en", "el servidor."]}
        wideLines={["Cada pago se verifica en el servidor."]}
      />
      <div className={styles.ticket} aria-hidden="true">
        <p className={styles.product}>
          Soul Starter Kit
          <span>Licencia libre de royalties</span>
        </p>
        <dl>
          <div data-known={Boolean(price)}>
            <dt>Precio</dt>
            <dd>{price ?? "Sin calcular"}</dd>
          </div>
          <div data-known={status === "Entregado"}>
            <dt>Estado</dt>
            <dd>{status ?? "Sin crear"}</dd>
          </div>
        </dl>
      </div>
      <div ref={map} className={styles.map} aria-hidden="true">
        <Strings ref={strings} links={links} />
        <ol className={styles.stations}>
          {stations.map(({ id, name, icon }) => (
            <li key={id} data-holding={holder === id}>
              <span className={styles.post} data-node={id} />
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
              onClick={() => {
                const { from, to } = spanOf(scores[variant], index);
                choose(variant, from, to);
              }}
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
          aria-checked={variant === 1}
          onClick={() => {
            const { from, to } = spanOf(scores[1 - variant], NOTICE);
            choose(1 - variant, from, animated ? undefined : to);
          }}
        >
          <span className={styles.track} aria-hidden="true" />
          Perder el aviso de Stripe
        </button>
        <p>
          Un cobro no puede depender de un solo mensaje. Piérdelo y mira cómo el
          pedido sigue adelante.
        </p>
        {animated && <PlayButton state={state} onToggle={toggle} />}
      </div>
    </section>
  );
}
