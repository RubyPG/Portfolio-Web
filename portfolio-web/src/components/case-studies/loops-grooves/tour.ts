/** Scroll positions of a block at rest, and how long it is shown. */
export interface Stop {
  from: number;
  to: number;
  hold: number;
}

interface Leg {
  /** Which of the planned stops it belongs to. */
  stop: number;
  start: number;
  duration: number;
  from: number;
  to: number;
  glide: boolean;
}

export interface Trip {
  legs: Leg[];
  duration: number;
}

const GLIDE = 1100;
/** A block taller than the sheet is still for a moment at both ends. */
const REST = 900;
/** Fastest comfortable reading, in pixels per millisecond. */
const PAN_SPEED = 0.1;

/**
 * Centred when it fits; otherwise it is read from top to bottom, with some
 * room around it.
 */
export function stopFor(
  top: number,
  height: number,
  stage: number,
  hold: number,
  room = 0,
): Stop {
  const extra = height + 2 * room - stage;
  if (extra > 0)
    return {
      from: top - room,
      to: top - room + extra,
      hold: Math.max(hold, extra / PAN_SPEED + 2 * REST),
    };
  const from = Math.max(0, top - (stage - height) / 2);
  return { from, to: from, hold };
}

/** The first stop that has not been left behind; the first one at the end. */
export function nextStop(stops: Stop[], position: number, stage: number) {
  const last = stops[stops.length - 1];
  if (position >= last.to - 4) return 0;
  return stops.findIndex(({ to }) => to >= position - stage / 2);
}

/** Joins the stops with glides, from wherever the sheet is now. */
export function planTour(stops: Stop[], position: number): Trip {
  const legs: Leg[] = [];
  let start = 0;
  let from = position;
  stops.forEach((place, stop) => {
    const add = (to: number, duration: number, glide: boolean) => {
      legs.push({ stop, start, duration, from, to, glide });
      start += duration;
      from = to;
    };
    if (Math.abs(place.from - from) > 1) add(place.from, GLIDE, true);
    if (place.hold) add(place.to, place.hold, false);
  });
  return { legs, duration: start };
}

const smooth = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const clamp = (value: number) => Math.min(1, Math.max(0, value));

const legAt = ({ legs }: Trip, elapsed: number) =>
  legs.find(({ start, duration }) => elapsed < start + duration) ??
  legs[legs.length - 1];

/** The stop on show at a given time, or the one the sheet is gliding to. */
export const tripStop = (trip: Trip, elapsed: number) =>
  legAt(trip, elapsed).stop;

/** Where the sheet has to be at a given time of the trip. */
export function tripPosition(trip: Trip, elapsed: number) {
  const leg = legAt(trip, elapsed);
  const time = elapsed - leg.start;
  const progress = leg.glide
    ? smooth(clamp(time / leg.duration))
    : clamp((time - REST) / Math.max(1, leg.duration - 2 * REST));
  return leg.from + (leg.to - leg.from) * progress;
}
