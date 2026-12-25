import {
  BEAT_SECONDS,
  composeBeat,
  STEP_SECONDS,
  type BeatNote,
} from "./commit-beat";

const NOISE_SECONDS = 0.5;

function createNoise(context: BaseAudioContext) {
  const buffer = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * NOISE_SECONDS),
    context.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  // A fixed seed: the beat sounds the same every time.
  let seed = 20261213;
  for (let i = 0; i < samples.length; i++) {
    seed = (seed * 16807) % 2147483647;
    samples[i] = (seed / 2147483647) * 2 - 1;
  }
  return buffer;
}

/** Schedule every note of the beat on a context, live or offline. */
export function scheduleBeat(
  context: BaseAudioContext,
  output: AudioNode,
  startAt: number,
  notes: readonly BeatNote[] = composeBeat(),
) {
  const noise = createNoise(context);
  const dry = context.createGain();
  dry.connect(output);
  // A dotted-eighth echo gives the plucked notes some room.
  const send = context.createGain();
  const delay = context.createDelay(1);
  const feedback = context.createGain();
  const damp = context.createBiquadFilter();
  send.gain.value = 0.32;
  delay.delayTime.value = STEP_SECONDS * 3;
  feedback.gain.value = 0.34;
  damp.type = "lowpass";
  damp.frequency.value = 2600;
  send.connect(delay);
  delay.connect(damp);
  damp.connect(feedback);
  feedback.connect(delay);
  damp.connect(output);

  const envelope = (at: number, level: number, length: number, attack = 0) => {
    const gain = context.createGain();
    if (attack) {
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(level, at + attack);
    } else gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    gain.connect(dry);
    return gain;
  };
  const tone = (
    type: OscillatorType,
    frequency: number,
    at: number,
    length: number,
    target: AudioNode,
  ) => {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    oscillator.connect(target);
    oscillator.start(at);
    oscillator.stop(at + length);
    return oscillator;
  };
  const hiss = (
    at: number,
    length: number,
    level: number,
    type: BiquadFilterType,
    frequency: number,
  ) => {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    source.buffer = noise;
    filter.type = type;
    filter.frequency.value = frequency;
    source.connect(filter);
    filter.connect(envelope(at, level, length));
    source.start(at);
    source.stop(at + length);
  };

  for (const { step, voice, pitches, gain } of notes) {
    const at = startAt + step * STEP_SECONDS;
    if (voice === "kick") {
      const body = tone("sine", 150, at, 0.32, envelope(at, 0.62 * gain, 0.32));
      body.frequency.exponentialRampToValueAtTime(46, at + 0.09);
    } else if (voice === "hat") hiss(at, 0.05, 0.17 * gain, "highpass", 7800);
    else if (voice === "snare") {
      hiss(at, 0.18, 0.34 * gain, "highpass", 1500);
      const body = tone("sine", 220, at, 0.14, envelope(at, 0.26 * gain, 0.14));
      body.frequency.exponentialRampToValueAtTime(150, at + 0.08);
    } else if (voice === "clap")
      for (const offset of [0, 0.012, 0.026])
        hiss(
          at + offset,
          offset === 0.026 ? 0.16 : 0.03,
          0.3 * gain,
          "bandpass",
          1700,
        );
    else if (voice === "bass") {
      const target = envelope(at, 0.42 * gain, 0.3, 0.006);
      tone("triangle", pitches[0], at, 0.3, target);
      tone("sine", pitches[0], at, 0.3, target);
    } else if (voice === "chord") {
      const last = pitches.length > 3;
      const length = last ? 1.5 : 0.3;
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(last ? 1700 : 1500, at);
      filter.frequency.exponentialRampToValueAtTime(420, at + length);
      const target = envelope(at, 0.14 * gain, length, 0.008);
      filter.connect(target);
      target.connect(send);
      for (const pitch of pitches) tone("sawtooth", pitch, at, length, filter);
    } else if (voice === "pluck") {
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(3400, at);
      filter.frequency.exponentialRampToValueAtTime(700, at + 0.2);
      const target = envelope(at, 0.22 * gain, 0.26, 0.004);
      filter.connect(target);
      target.connect(send);
      tone("triangle", pitches[0], at, 0.26, filter);
      tone("square", pitches[0] / 2, at, 0.26, filter);
    } else {
      const target = envelope(at, 0.12 * gain, 0.5, 0.003);
      target.connect(send);
      tone("sine", pitches[0], at, 0.5, target);
      tone("sine", pitches[0] * 2.01, at, 0.2, envelope(at, 0.03 * gain, 0.2));
    }
  }
}

export interface BeatPlayer {
  play(): Promise<void>;
  stop(): void;
  /** Current step while playing, otherwise null. */
  position(): number | null;
  dispose(): void;
}

/** Plays the beat with Web Audio only: there are no sound files to download. */
export function createBeatPlayer(onEnd: () => void): BeatPlayer {
  let context: AudioContext | null = null;
  let bus: GainNode | null = null;
  let startAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let request = 0;

  const stop = () => {
    request++;
    clearTimeout(timer);
    if (!context || !bus) return;
    const closing = bus;
    bus = null;
    const now = context.currentTime;
    closing.gain.cancelScheduledValues(now);
    closing.gain.setValueAtTime(closing.gain.value, now);
    closing.gain.linearRampToValueAtTime(0, now + 0.06);
    setTimeout(() => closing.disconnect(), 120);
  };

  return {
    async play() {
      stop();
      const own = request;
      context ??= new AudioContext();
      if (context.state === "suspended") await context.resume();
      // Stopped again while the browser was getting its audio ready.
      if (own !== request) return;
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.16;
      bus = context.createGain();
      bus.gain.value = 0.8;
      bus.connect(compressor);
      compressor.connect(context.destination);
      startAt = context.currentTime + 0.08;
      scheduleBeat(context, bus, startAt);
      timer = setTimeout(
        () => {
          stop();
          onEnd();
        },
        (BEAT_SECONDS + 0.2) * 1000,
      );
    },
    stop,
    position() {
      if (!context || !bus) return null;
      return Math.max(0, (context.currentTime - startAt) / STEP_SECONDS);
    },
    dispose() {
      stop();
      void context?.close().catch(() => {});
      context = null;
    },
  };
}
