import { midiToFreq } from "./theory";

/**
 * Small in-browser piano. No samples: a few harmonic partials and a
 * quick-attack, long-release envelope. Timbre "bass" is the left hand of
 * the full-band playback.
 */

type Timbre = "piano" | "bass";

interface PlayOptions {
  at?: number;
  duration?: number;
  gain?: number;
  timbre?: Timbre;
}

let audioCtx: AudioContext | null = null;
let ready: Promise<AudioContext> | null = null;

function createContext(): AudioContext {
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) throw new Error("Web Audio is not available in this browser");
  return new Ctx();
}

function prepare(): Promise<AudioContext> {
  ready ??= (async () => {
    audioCtx ??= createContext();
    if (audioCtx.state === "suspended") await audioCtx.resume();
    return audioCtx;
  })();
  return ready;
}

const PARTIALS: Record<Timbre, [number, number, OscillatorType][]> = {
  bass: [
    [1, 1, "sine"],
    [2, 0.25, "triangle"],
  ],
  piano: [
    [1, 1, "triangle"],
    [2, 0.32, "sine"],
    [3, 0.12, "sine"],
    [4, 0.05, "sine"],
  ],
};

function schedule(ctx: AudioContext, note: number, options: PlayOptions): void {
  const start = ctx.currentTime + (options.at ?? 0);
  const duration = options.duration ?? 0.9;
  const peak = options.gain ?? 0.18;
  const timbre = options.timbre ?? "piano";
  const attack = 0.012;

  const master = ctx.createGain();
  master.gain.setValueAtTime(1e-4, start);
  master.gain.exponentialRampToValueAtTime(peak, start + attack);
  master.gain.exponentialRampToValueAtTime(Math.max(peak * 0.28, 1e-4), start + duration * 0.45);
  master.gain.exponentialRampToValueAtTime(1e-4, start + duration);
  master.connect(ctx.destination);

  for (const [harmonic, amount, type] of PARTIALS[timbre]) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = midiToFreq(note) * harmonic;
    const gain = ctx.createGain();
    gain.gain.value = amount;
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.1);
  }
}

function play(note: number, options: PlayOptions): void {
  void prepare()
    .then((ctx) => schedule(ctx, note, options))
    .catch(() => {
      /* Autoplay policies or a missing audio device should not break the page. */
    });
}

/** Notes of a block chord, barely staggered so they speak together. */
export function playBlock(notes: number[], at = 0, duration = 1.3, gain = 0.13): void {
  notes.forEach((note, index) => play(note, { at: at + index * 0.008, duration, gain }));
}

export function playScaleRun(notes: number[]): void {
  notes.forEach((note, index) => play(note, { at: index * 0.28, duration: 0.55 }));
}

export function playArpeggio(notes: number[], at = 0, step = 0.16): void {
  [...notes, notes[0] + 12].forEach((note, index) =>
    play(note, { at: at + index * step, duration: 0.5, gain: 0.15 }),
  );
}

export type ProgressionStyle = "chords" | "band" | "arpeggio";

export function playProgression(voicings: number[][], style: ProgressionStyle): void {
  const step = style === "arpeggio" ? 0.16 : 1.1;
  voicings.forEach((notes, index) => {
    if (style === "chords") {
      playBlock(notes, index * step, 1.2);
      return;
    }
    if (style === "arpeggio") {
      playArpeggio(notes, index * step * 4, step);
      return;
    }
    const at = index * step;
    play(notes[0] - 24, { at, duration: step * 0.9, gain: 0.22, timbre: "bass" });
    playBlock(notes, at, step * 0.95, 0.1);
    play(notes[0] - 12, { at: at + step * 0.5, duration: step * 0.4, gain: 0.12, timbre: "bass" });
    playBlock(
      notes.map((note) => note + 12),
      at + step * 0.5,
      step * 0.4,
      0.05,
    );
  });
}
