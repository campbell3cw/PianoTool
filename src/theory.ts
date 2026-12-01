/**
 * Major-key spelling and diatonic harmony.
 *
 * A note is a letter (C = 0 … B = 6), an accidental in semitones, and an
 * octave. Scales walk letter by letter and pick the accidental that lands on
 * the right pitch, so every key spells its own chords (B♭, C♭, F♯, …)
 * instead of a single sharp/flat table.
 *
 * Octave numbers are scientific pitch: C4 is middle C, MIDI 60.
 */

export type KeyId =
  | "C"
  | "G"
  | "D"
  | "A"
  | "E"
  | "B"
  | "Gb"
  | "Db"
  | "Ab"
  | "Eb"
  | "Bb"
  | "F";

export interface Note {
  /** 0 = C, 1 = D, … 6 = B. */
  letter: number;
  /** Semitones away from the letter: −1 flat, +1 sharp, 0 natural. */
  acc: number;
  octave: number;
}

export interface KeyDef {
  id: KeyId;
  /** Chip label. The enharmonic key is shown as "F♯ / G♭". */
  label: string;
  tonic: { letter: number; acc: number };
  /** Positive = sharps in the signature, negative = flats. */
  signature: number;
}

export interface Chord {
  degree: number;
  numeral: string;
  quality: "major" | "minor" | "diminished";
  fullName: string;
  shortName: string;
  notes: Note[];
}

export const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;
/** Pitch class of each letter when it is natural. */
export const LETTER_PC = [0, 2, 4, 5, 7, 9, 11] as const;
const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11] as const;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"] as const;

/** Circle-of-fifths order, starting at the top with C. */
export const KEYS: readonly KeyDef[] = [
  { id: "C", label: "C", tonic: { letter: 0, acc: 0 }, signature: 0 },
  { id: "G", label: "G", tonic: { letter: 4, acc: 0 }, signature: 1 },
  { id: "D", label: "D", tonic: { letter: 1, acc: 0 }, signature: 2 },
  { id: "A", label: "A", tonic: { letter: 5, acc: 0 }, signature: 3 },
  { id: "E", label: "E", tonic: { letter: 2, acc: 0 }, signature: 4 },
  { id: "B", label: "B", tonic: { letter: 6, acc: 0 }, signature: 5 },
  { id: "Gb", label: "F♯ / G♭", tonic: { letter: 4, acc: -1 }, signature: -6 },
  { id: "Db", label: "D♭", tonic: { letter: 1, acc: -1 }, signature: -5 },
  { id: "Ab", label: "A♭", tonic: { letter: 5, acc: -1 }, signature: -4 },
  { id: "Eb", label: "E♭", tonic: { letter: 2, acc: -1 }, signature: -3 },
  { id: "Bb", label: "B♭", tonic: { letter: 6, acc: -1 }, signature: -2 },
  { id: "F", label: "F", tonic: { letter: 3, acc: 0 }, signature: -1 },
];

export const PROGRESSIONS: readonly { label: string; degrees: number[] }[] = [
  { label: "I – V – vi – IV", degrees: [0, 4, 5, 3] },
  { label: "vi – IV – I – V", degrees: [5, 3, 0, 4] },
  { label: "IV – I – V – vi", degrees: [3, 0, 4, 5] },
  { label: "ii – V – I", degrees: [1, 4, 0] },
  { label: "I – vi – IV – V", degrees: [0, 5, 3, 4] },
];

export function getKey(id: KeyId): KeyDef {
  return KEYS.find((key) => key.id === id) ?? KEYS[0];
}

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

/** Signed pitch-class distance from `to` up to `from`, folded into (−6, 6]. */
export function pcDelta(from: number, to: number): number {
  let delta = (from - to) % 12;
  if (delta > 6) delta -= 12;
  if (delta < -6) delta += 12;
  return delta;
}

export function spellAccidental(acc: number): string {
  if (acc === 0) return "";
  if (acc === 1) return "♯";
  if (acc === 2) return "♯♯";
  if (acc === -1) return "♭";
  if (acc === -2) return "♭♭";
  return acc > 0 ? "♯".repeat(acc) : "♭".repeat(-acc);
}

export function spell(note: Note): string {
  const letter = LETTERS[((note.letter % 7) + 7) % 7];
  return letter + spellAccidental(note.acc);
}

export function midi(note: Note): number {
  return 12 * (note.octave + 1) + LETTER_PC[note.letter] + note.acc;
}

/** Staff position: each letter step is one position, accidentals do not move it. */
export function diatonicIndex(note: Note): number {
  return note.octave * 7 + note.letter;
}

export function midiToFreq(note: number): number {
  return 440 * 2 ** ((note - 69) / 12);
}

export function signatureLabel(key: KeyDef): string {
  if (key.signature === 0) return "";
  if (key.signature > 0) return `${key.signature}♯`;
  return `${Math.abs(key.signature)}♭`;
}

export function buildScale(key: KeyDef, octave = 4): Note[] {
  const tonicPc = LETTER_PC[key.tonic.letter] + key.tonic.acc;
  return MAJOR_STEPS.map((interval, degree) => {
    const letterIndex = key.tonic.letter + degree;
    const letter = letterIndex % 7;
    const carry = Math.floor(letterIndex / 7);
    return {
      letter,
      acc: pcDelta(tonicPc + interval, LETTER_PC[letter]),
      octave: octave + carry,
    };
  });
}

/** Scale degree, wrapping into higher octaves when `degree` passes 6. */
export function degreeNote(key: KeyDef, degree: number, octave = 4): Note {
  const scale = buildScale(key, octave);
  const index = ((degree % 7) + 7) % 7;
  const carry = Math.floor(degree / 7);
  const note = scale[index];
  return { ...note, octave: note.octave + carry };
}

/** Eight notes, tonic up to the tonic an octave higher, for the staff and playback. */
export function scaleRun(key: KeyDef, octave = 4): Note[] {
  const scale = buildScale(key, octave);
  const tonic = scale[0];
  return [...scale, { ...tonic, octave: tonic.octave + 1 }];
}

export function chordQuality(notes: Note[]): Chord["quality"] {
  const [root, third, fifth] = notes.map(midi);
  const thirdInterval = third - root;
  const fifthInterval = fifth - root;
  if (thirdInterval === 4 && fifthInterval === 7) return "major";
  if (thirdInterval === 3 && fifthInterval === 7) return "minor";
  return "diminished";
}

export function buildChord(key: KeyDef, degree: number, octave = 4): Chord {
  const notes = [0, 2, 4].map((step) => degreeNote(key, degree + step, octave));
  const quality = chordQuality(notes);
  const rootName = spell(notes[0]);
  const roman = ROMAN[degree] ?? "I";
  const numeral =
    quality === "major" ? roman : quality === "minor" ? roman.toLowerCase() : `${roman.toLowerCase()}°`;
  const shortName =
    quality === "major" ? rootName : quality === "minor" ? `${rootName}m` : `${rootName}°`;
  return {
    degree,
    numeral,
    quality,
    fullName: `${rootName} ${quality}`,
    shortName,
    notes,
  };
}

export function diatonicChords(key: KeyDef, octave = 4): Chord[] {
  return [0, 1, 2, 3, 4, 5, 6].map((degree) => buildChord(key, degree, octave));
}

/**
 * Shift a chord so its root sits between G3 and G4 (MIDI 55–67).
 * The staff keeps the written octave; playback uses this register.
 */
export function comfortableVoicing(notes: Note[]): number[] {
  const midis = notes.map(midi);
  let shift = 0;
  const root = midis[0];
  while (root + shift < 55) shift += 12;
  while (root + shift > 67) shift -= 12;
  return midis.map((note) => note + shift);
}

function naturalAt(index: number): Note {
  return {
    letter: ((index % 7) + 7) % 7,
    acc: 0,
    octave: Math.floor(index / 7),
  };
}

/**
 * White-key window for the big piano: one natural below the tonic through
 * the natural an octave above it. Buffer keys on each end stay uncolored.
 */
export function naturalWindow(note: Note): { from: number; to: number } {
  const index = diatonicIndex(note);
  return { from: midi(naturalAt(index - 1)), to: midi(naturalAt(index + 7)) };
}

/**
 * Chord keyboards pad the window when the root is D, G, or A so the black
 * keys on either end are not clipped.
 */
const PAD_BEFORE: Record<number, number> = { 2: 2, 7: 2, 9: 4 };
const PAD_AFTER: Record<number, number> = { 2: 2, 7: 4, 9: 2 };

export function chordWindow(root: Note): { from: number; to: number } {
  const window = naturalWindow(root);
  return {
    from: window.from - (PAD_BEFORE[mod12(window.from)] ?? 0),
    to: window.to + (PAD_AFTER[mod12(window.to)] ?? 0),
  };
}
