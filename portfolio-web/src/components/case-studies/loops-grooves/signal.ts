/**
 * The graphs of the presentation are made of strings: a signal crosses one and
 * leaves it swinging. Here is their geometry, without any drawing.
 */

export interface Point {
  x: number;
  y: number;
}

/** What a string holds on to: its centre and its size. */
export interface Box extends Point {
  width: number;
  height: number;
}

/** A place on a string for every value from 0 to 1. */
export type Curve = (t: number) => Point;

export const straight =
  (a: Point, b: Point): Curve =>
  (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** Jumps over whatever is in between. */
export const over =
  (a: Point, b: Point, rise: number): Curve =>
  (t) => {
    const { x, y } = straight(a, b)(t);
    return { x, y: y - rise * 4 * t * (1 - t) };
  };

/** The shorter way round a circle, from one of its points to another. */
export function arc(center: Point, a: Point, b: Point): Curve {
  const radius = Math.hypot(a.x - center.x, a.y - center.y);
  const from = Math.atan2(a.y - center.y, a.x - center.x);
  const to = Math.atan2(b.y - center.y, b.x - center.x);
  const turn = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return (t) => ({
    x: center.x + radius * Math.cos(from + turn * t),
    y: center.y + radius * Math.sin(from + turn * t),
  });
}

/** Leaves and arrives along the same axis, like a cable between two rows. */
export function cable(a: Point, b: Point, axis: "x" | "y"): Curve {
  const bend = (b[axis] - a[axis]) * 0.55;
  const c = { ...a, [axis]: a[axis] + bend };
  const d = { ...b, [axis]: b[axis] - bend };
  return (t) => {
    const u = 1 - t;
    const mix = (key: "x" | "y") =>
      u ** 3 * a[key] +
      3 * u ** 2 * t * c[key] +
      3 * u * t ** 2 * d[key] +
      t ** 3 * b[key];
    return { x: mix("x"), y: mix("y") };
  };
}

/** How far a string goes in under the box that holds it. */
const UNDER = 18;

/** From a box to one at its side. Its strings hold on to it one by one. */
export function across(a: Box, b: Box): Curve {
  const way = Math.sign(b.x - a.x);
  return cable(
    { x: a.x + way * (a.width / 2 - UNDER), y: a.y + (b.y - a.y) * 0.2 },
    { x: b.x - way * (b.width / 2 - UNDER), y: b.y },
    "x",
  );
}

/** The height in which the strings that go down together open up. */
const FORK = 56;

/** From a box to one below or above it: straight on until it is close. */
export function along(a: Box, b: Box): Curve {
  const way = Math.sign(b.y - a.y);
  const start = { x: a.x, y: a.y + way * (a.height / 2 - UNDER) };
  const end = { x: b.x, y: b.y - way * (b.height / 2 - UNDER) };
  const trunk = Math.max(0, way * (end.y - start.y) - FORK - 2 * UNDER);
  const fork = { x: a.x, y: start.y + way * trunk };
  const share = trunk / (trunk + Math.hypot(end.x - fork.x, end.y - fork.y));
  const together = straight(start, fork);
  const apart = cable(fork, end, "y");
  return (t) =>
    t < share ? together(t / share) : apart((t - share) / (1 - share));
}

/** A curve measured once: its points, the side each one swings to, its length. */
export interface Line {
  points: Point[];
  normals: Point[];
  length: number;
}

const SPACING = 5;

export function measure(curve: Curve): Line {
  let length = 0;
  for (let i = 0; i < 24; i++) {
    const [a, b] = [curve(i / 24), curve((i + 1) / 24)];
    length += Math.hypot(b.x - a.x, b.y - a.y);
  }
  const last = Math.max(8, Math.round(length / SPACING));
  const points = Array.from({ length: last + 1 }, (_, i) => curve(i / last));
  const normals = points.map((_, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(last, i + 1)];
    const size = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (a.y - b.y) / size, y: (b.x - a.x) / size };
  });
  return { points, normals, length };
}

export interface Pose {
  /** How far the signal has gone, from 0 to 1. Above 1 the string settles. */
  head: number;
  /** The signal travels from the end of the string to its start. */
  reverse?: boolean;
  /** The signal drops halfway. */
  lost?: boolean;
  /** Seconds since every crossed string sounded at once. */
  chord?: number;
}

/** What shows of a signal: how far it has gone and, if it is lost, fallen. */
export function travel({ head, lost }: Pose) {
  if (!lost) return { reach: Math.min(1, head), drop: 0 };
  return {
    reach: Math.min(1, head / 0.6) / 2,
    drop: Math.min(1, Math.max(0, (head - 0.6) / 0.4)),
  };
}

const HEIGHT = 9;
const WAVE = 44;
/** Behind the signal, the swing fades away in four waves. */
const TAIL = 4 * WAVE;

/** Sideways movement of a string at one of its places. Its ends never move. */
export function swing(place: number, head: number, length: number) {
  const behind = (head - place) * length;
  if (behind <= 0 || behind >= TAIL) return 0;
  const held = Math.min(1, place * 6, (1 - place) * 6);
  return (
    HEIGHT *
    held *
    Math.min(1, behind / 14) *
    Math.exp(-behind / 100) *
    (1 - (behind / TAIL) ** 2) *
    Math.sin((behind / WAVE) * 2 * Math.PI)
  );
}

const RINGING = 1.6;

/** A string that sounds in place, in three parts, until it is still. */
export const ring = (place: number, seconds: number) =>
  12 *
  Math.sin(3 * Math.PI * place) *
  Math.exp(-3.2 * seconds) *
  Math.sin(22 * seconds);

/** Whether a string that has been crossed is still again. */
export const isSettled = ({ head, chord = RINGING }: Pose, { length }: Line) =>
  (head - 1) * length > TAIL && chord >= RINGING;

/** The same pose once everything has stopped moving. */
export const settle = (pose?: Pose): Pose | undefined =>
  pose && { ...pose, head: Infinity, chord: undefined };

/** Where a place of the string is now, with its swing. */
export function placeOn(line: Line, place: number, pose?: Pose): Point {
  const last = line.points.length - 1;
  const index = Math.min(last - 1, Math.max(0, Math.floor(place * last)));
  const part = place * last - index;
  const [a, b] = [line.points[index], line.points[index + 1]];
  const point = straight(a, b)(part);
  if (!pose) return point;
  const { head, reverse, chord } = pose;
  const side = straight(line.normals[index], line.normals[index + 1])(part);
  const distance =
    swing(reverse ? 1 - place : place, head, line.length) +
    (chord === undefined ? 0 : ring(place, chord));
  return { x: point.x + side.x * distance, y: point.y + side.y * distance };
}

const write = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/**
 * Where the path of a string is cut into curves: a few along it and, behind
 * the signal, one for each crest and each crossing. The graphics card draws
 * short paths by itself; each long one costs it a new texture in every frame.
 */
function cutsOf({ length }: Line, pose: Pose | undefined) {
  const { head = 0, reverse, chord } = pose ?? {};
  const cuts: number[] = [];
  const few = Math.max(chord === undefined ? 4 : 12, Math.ceil(length / 64));
  for (let i = 1; i < few; i++) {
    const behind = (head - i / few) * length;
    if (behind <= 0 || behind >= TAIL) cuts.push(i / few);
  }
  for (let behind = WAVE / 8; behind < TAIL; behind += WAVE / 4)
    cuts.push(head - behind / length);
  cuts.push(head, head - TAIL / length);
  return (reverse ? cuts.map((cut) => 1 - cut) : cuts).sort((a, b) => a - b);
}

/** The path of a string, or of one of its stretches. */
export function trace(line: Line, pose?: Pose, from = 0, to = 1) {
  const at = (place: number) => placeOn(line, place, pose);
  const cuts = cutsOf(line, pose).filter((cut) => cut > from && cut < to);
  let path = `M${write(at(from))}`;
  let start = from;
  for (const end of [...cuts, to]) {
    // Each curve also goes through the middle of its stretch.
    const between = straight(at(start), at(end))(0.5);
    const middle = at((start + end) / 2);
    const bend = straight(between, middle)(2);
    path += `Q${write(bend)} ${write(at(end))}`;
    start = end;
  }
  return path;
}

/** What crosses a string, and what it says on the way. */
export interface Signal {
  from: string;
  to: string;
  label?: string;
  lost?: boolean;
}

/** A signal, or several that leave at the same time. */
export type Move = Signal | readonly Signal[];

export interface Beat extends Signal {
  /** Which of the steps it belongs to. */
  step: number;
  start: number;
  end: number;
}

export interface Score {
  beats: Beat[];
  duration: number;
  /** When everything that has been crossed sounds at once. */
  chord?: number;
}

const LEAD = 700;
const CROSSING = 720;
const READING = 1500;

/** Puts the moves one after another, with time to read after each step. */
export function compose(
  steps: readonly (readonly Move[])[],
  { reading = READING, chord = false } = {},
): Score {
  const beats: Beat[] = [];
  let clock = LEAD;
  steps.forEach((moves, step) => {
    for (const move of moves) {
      for (const signal of [move].flat())
        beats.push({ ...signal, step, start: clock, end: clock + CROSSING });
      clock += CROSSING;
    }
    clock += reading;
  });
  if (!chord) return { beats, duration: clock };
  const start = beats[beats.length - 1].end + 90;
  return {
    beats,
    duration: Math.max(clock, start + RINGING * 1000),
    chord: start,
  };
}

/** When a step starts, and the moment before the next one does. */
export function spanOf({ beats, duration }: Score, step: number) {
  const { start } = beats.find((beat) => beat.step === step)!;
  const next = beats.find((beat) => beat.step > step);
  return { from: start, to: next ? next.start - 1 : duration };
}

const chordAt = ({ chord = Infinity }: Score, elapsed: number) =>
  elapsed >= chord ? chord : undefined;

/** The pose of the string between two nodes; none until something crosses it. */
export function poseAt(
  score: Score,
  { from, to }: Pick<Signal, "from" | "to">,
  elapsed: number,
): Pose | undefined {
  const beat = score.beats.findLast(
    (beat) =>
      beat.start <= elapsed &&
      ((beat.from === from && beat.to === to) ||
        (beat.from === to && beat.to === from)),
  );
  if (!beat) return;
  const time = (elapsed - beat.start) / (beat.end - beat.start);
  const chord = chordAt(score, elapsed);
  return {
    head: time < 1 ? (1 - Math.cos(Math.PI * time)) / 2 : time,
    reverse: beat.from !== from,
    lost: beat.lost,
    chord: chord && (elapsed - chord) / 1000,
  };
}

/** When a node last received something, or sent the first signal. */
export function reachedAt(score: Score, node: string, elapsed: number) {
  let reached: number | undefined;
  for (const { from, to, lost, start, end } of score.beats) {
    if (from === node && start <= elapsed) reached ??= start;
    if (to === node && !lost && end <= elapsed) reached = end;
  }
  return reached && (chordAt(score, elapsed) ?? reached);
}
