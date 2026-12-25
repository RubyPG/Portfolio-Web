import { commitLevel, days, totalSteps, type TrackId } from "./history";

export const BPM = 112;
/** One sixteenth note. A working day lasts sixteen of them: one bar. */
export const STEP_SECONDS = 60 / BPM / 4;
/** The last chord rings after the final step. */
export const TAIL_SECONDS = 1.6;
export const BEAT_SECONDS = totalSteps * STEP_SECONDS + TAIL_SECONDS;

export type Voice =
  "kick" | "hat" | "snare" | "clap" | "bass" | "chord" | "pluck" | "bell";

export interface BeatNote {
  step: number;
  voice: Voice;
  /** Frequencies in Hz. Percussion has none. */
  pitches: readonly number[];
  gain: number;
}

const voices: Record<TrackId, Voice> = {
  store: "pluck",
  admin: "bass",
  i18n: "chord",
  payments: "snare",
  accounts: "bell",
  brand: "clap",
  docs: "hat",
};

interface Chord {
  root: number;
  tones: readonly [number, number, number, number];
}

// A minor, F, C and G, with the tones voiced close together.
const Am: Chord = { root: 55, tones: [220, 261.63, 329.63, 392] };
const F: Chord = { root: 43.65, tones: [220, 261.63, 349.23, 440] };
const C: Chord = { root: 65.41, tones: [196, 261.63, 329.63, 392] };
const G: Chord = { root: 49, tones: [196, 246.94, 293.66, 392] };
/** One chord per working day; the last bar resolves. */
const progression = [Am, F, C, G, Am, F, C, G, C];

const pluckPattern = [0, 2, 1, 3, 2, 1];
const bellPattern = [3, 1, 2, 0];

function pitchesFor(voice: Voice, chord: Chord, turn: number) {
  if (voice === "bass")
    return [chord.root * [1, 1, 1.5, 2][turn % 4] * (chord.root < 50 ? 2 : 1)];
  if (voice === "chord") return chord.tones.slice(0, 3);
  if (voice === "pluck")
    return [chord.tones[pluckPattern[turn % pluckPattern.length]] * 2];
  if (voice === "bell")
    return [chord.tones[bellPattern[turn % bellPattern.length]] * 4];
  return [];
}

/**
 * The commit history as music. The day of a commit picks the bar; its order,
 * the step; its area, the instrument, and its size, the volume. Commits that
 * meet on one step and one instrument share a note. A plain kick keeps time
 * and the three quiet days stay quiet.
 */
export function composeBeat(): BeatNote[] {
  const notes: BeatNote[] = [];
  let bar = 0;
  for (const day of days) {
    if (!day.commits.length) continue;
    const chord = progression[bar++ % progression.length];
    for (let step = 0; step < day.steps; step += 4)
      notes.push({
        step: day.start + step,
        voice: "kick",
        pitches: [],
        gain: 0.9,
      });
    const turns = new Map<Voice, number>();
    const placed = new Map<string, BeatNote>();
    day.commits.forEach((commit, index) => {
      const voice = voices[commit.track];
      const step =
        day.start + Math.floor((index * day.steps) / day.commits.length);
      const gain = 0.45 + 0.55 * commitLevel(commit.lines);
      const key = `${step}:${voice}`;
      const same = placed.get(key);
      // Two commits of one area on the same step sound as one stronger note.
      if (same) {
        same.gain = Math.min(1, Math.max(same.gain, gain) + 0.1);
        return;
      }
      const turn = turns.get(voice) ?? 0;
      turns.set(voice, turn + 1);
      const note: BeatNote = {
        step,
        voice,
        pitches: pitchesFor(voice, chord, turn),
        gain,
      };
      placed.set(key, note);
      notes.push(note);
    });
  }
  notes.push(
    { step: totalSteps, voice: "kick", pitches: [], gain: 1 },
    { step: totalSteps, voice: "bass", pitches: [C.root], gain: 1 },
    { step: totalSteps, voice: "chord", pitches: C.tones, gain: 1 },
  );
  return notes.sort((a, b) => a.step - b.step);
}
