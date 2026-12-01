import { describe, expect, it } from "vitest";
import { circlePoint } from "./circle";
import { keyboardLayout } from "./keyboard";
import { staffLayout } from "./staff";
import {
  KEYS,
  PROGRESSIONS,
  buildScale,
  chordWindow,
  comfortableVoicing,
  diatonicChords,
  getKey,
  midi,
  naturalWindow,
  pcDelta,
  scaleRun,
  signatureLabel,
  spell,
  type KeyId,
} from "./theory";

const SCALES: Record<KeyId, string[]> = {
  C: ["C", "D", "E", "F", "G", "A", "B"],
  G: ["G", "A", "B", "C", "D", "E", "F♯"],
  D: ["D", "E", "F♯", "G", "A", "B", "C♯"],
  A: ["A", "B", "C♯", "D", "E", "F♯", "G♯"],
  E: ["E", "F♯", "G♯", "A", "B", "C♯", "D♯"],
  B: ["B", "C♯", "D♯", "E", "F♯", "G♯", "A♯"],
  Gb: ["G♭", "A♭", "B♭", "C♭", "D♭", "E♭", "F"],
  Db: ["D♭", "E♭", "F", "G♭", "A♭", "B♭", "C"],
  Ab: ["A♭", "B♭", "C", "D♭", "E♭", "F", "G"],
  Eb: ["E♭", "F", "G", "A♭", "B♭", "C", "D"],
  Bb: ["B♭", "C", "D", "E♭", "F", "G", "A"],
  F: ["F", "G", "A", "B♭", "C", "D", "E"],
};

describe("pitch spelling", () => {
  it("folds pitch-class distance into a single accidental", () => {
    expect(pcDelta(11, 0)).toBe(-1);
    expect(pcDelta(0, 11)).toBe(1);
    expect(pcDelta(6, 0)).toBe(6);
    expect(pcDelta(7, 0)).toBe(-5);
  });

  it("spells every major scale and walks whole-whole-half", () => {
    for (const key of KEYS) {
      const notes = buildScale(key);
      expect(notes.map(spell)).toEqual(SCALES[key.id]);
      const steps = notes.map(midi);
      expect(steps.slice(1).map((value, index) => value - steps[index])).toEqual([2, 2, 1, 2, 2, 2]);
      const run = scaleRun(key).map(midi);
      expect(run.slice(1).map((value, index) => value - run[index])).toEqual([2, 2, 1, 2, 2, 2, 1]);
      expect(new Set(notes.map((note) => note.letter)).size).toBe(7);
    }
  });

  it("puts middle C at MIDI 60", () => {
    expect(midi({ letter: 0, acc: 0, octave: 4 })).toBe(60);
  });

  it("spells C♭ on the same piano key as B", () => {
    const cb = buildScale(getKey("Gb"))[3];
    expect(spell(cb)).toBe("C♭");
    expect(midi(cb)).toBe(71);
    expect(midi({ letter: 6, acc: 0, octave: 4 })).toBe(71);
  });
});

describe("diatonic chords", () => {
  it("names the seven triads in C, F, and G♭", () => {
    expect(diatonicChords(getKey("C")).map((chord) => [chord.numeral, chord.fullName, chord.shortName])).toEqual([
      ["I", "C major", "C"],
      ["ii", "D minor", "Dm"],
      ["iii", "E minor", "Em"],
      ["IV", "F major", "F"],
      ["V", "G major", "G"],
      ["vi", "A minor", "Am"],
      ["vii°", "B diminished", "B°"],
    ]);
    expect(diatonicChords(getKey("F")).map((chord) => chord.shortName)).toEqual([
      "F",
      "Gm",
      "Am",
      "B♭",
      "C",
      "Dm",
      "E°",
    ]);
    expect(diatonicChords(getKey("Gb")).map((chord) => chord.shortName)).toEqual([
      "G♭",
      "A♭m",
      "B♭m",
      "C♭",
      "D♭",
      "E♭m",
      "F°",
    ]);
  });

  it("spells the note names shown under each C chord", () => {
    expect(diatonicChords(getKey("C")).map((chord) => chord.notes.map(spell).join(" – "))).toEqual([
      "C – E – G",
      "D – F – A",
      "E – G – B",
      "F – A – C",
      "G – B – D",
      "A – C – E",
      "B – D – F",
    ]);
  });

  it("keeps playback roots between G3 and G4", () => {
    for (const key of KEYS) {
      for (const chord of diatonicChords(key)) {
        const [root] = comfortableVoicing(chord.notes);
        expect(root).toBeGreaterThanOrEqual(55);
        expect(root).toBeLessThanOrEqual(67);
      }
    }
  });
});

describe("progressions", () => {
  it("uses the five patterns from the live site", () => {
    const chords = diatonicChords(getKey("C"));
    expect(PROGRESSIONS.map((item) => item.degrees.map((degree) => chords[degree].shortName).join(" – "))).toEqual([
      "C – G – Am – F",
      "Am – F – C – G",
      "F – C – G – Am",
      "Dm – G – C",
      "C – Am – F – G",
    ]);
    const flat = diatonicChords(getKey("Gb"));
    expect(PROGRESSIONS[3].degrees.map((degree) => flat[degree].shortName).join(" – ")).toBe("A♭m – D♭ – G♭");
  });
});

describe("keyboards", () => {
  it("frames C major from B3 to C5 with the live black-key geometry", () => {
    const tonic = buildScale(getKey("C"))[0];
    const range = naturalWindow(tonic);
    expect(range).toEqual({ from: 59, to: 72 });
    const layout = keyboardLayout(range.from, range.to);
    expect(layout.whites).toHaveLength(9);
    expect(layout.blacks.map((key) => key.midi)).toEqual([61, 63, 66, 68, 70]);
    const lefts = [18.77777777777778, 29.888888888888886, 52.111111111111114, 63.222222222222214, 74.33333333333333];
    layout.blacks.forEach((key, index) => {
      expect(key.left).toBeCloseTo(lefts[index], 10);
      expect(key.width).toBeCloseTo(6.888888888888888, 10);
    });
  });

  it("pads chord keyboards the way the live page did", () => {
    const chords = diatonicChords(getKey("C"));
    const whites = (degree: number) => {
      const range = chordWindow(chords[degree].notes[0]);
      return keyboardLayout(range.from, range.to).whites.length;
    };
    expect(whites(0)).toBe(9);
    expect(whites(1)).toBe(10);
    expect(whites(2)).toBe(10);
    expect(whites(3)).toBe(9);
    expect(whites(4)).toBe(11);
    expect(whites(5)).toBe(11);
    expect(whites(6)).toBe(11);
  });
});

describe("staff geometry", () => {
  it("places the C major scale on the treble staff like the live page", () => {
    const layout = staffLayout(scaleRun(getKey("C")), false, 130);
    expect(layout.width).toBe(424);
    expect(layout.height).toBe(130);
    expect(layout.lines).toEqual([41, 53, 65, 77, 89]);
    expect(layout.clef.y).toBeCloseTo(93.8, 8);
    expect(layout.clef.fontSize).toBeCloseTo(51.6, 8);
    expect(layout.notes.map((note) => note.x)).toEqual([74, 114, 154, 194, 234, 274, 314, 354]);
    expect(layout.notes.map((note) => note.y)).toEqual([101, 95, 89, 83, 77, 71, 65, 59]);
    expect(layout.notes[0].ledgers).toEqual([101]);
    expect(layout.notes[1].ledgers).toEqual([]);
  });

  it("stacks a C major triad", () => {
    const chord = diatonicChords(getKey("C"))[0];
    const layout = staffLayout(chord.notes, true, 104);
    expect(layout.width).toBe(150);
    expect(layout.lines).toEqual([28, 40, 52, 64, 76]);
    expect(layout.notes.map((note) => note.y)).toEqual([88, 76, 64]);
    expect(layout.notes.every((note) => note.x === 96)).toBe(true);
  });

  it("draws a sharp in front of F♯ in G major", () => {
    const layout = staffLayout(scaleRun(getKey("G")), false, 130);
    const fs = layout.notes.find((note) => spell(note.note) === "F♯");
    expect(fs?.accidental).toBe("♯");
  });
});

describe("circle of fifths", () => {
  it("matches the positions rendered on the live page", () => {
    const expected = [
      [150, 42],
      [204, 56.47],
      [243.53, 96],
      [258, 150],
      [243.53, 204],
      [204, 243.53],
      [150, 258],
      [96, 243.53],
      [56.47, 204],
      [42, 150],
      [56.47, 96],
      [96, 56.47],
    ];
    expected.forEach(([x, y], index) => {
      expect(circlePoint(index, 12, 108)).toEqual({ x, y });
    });
  });

  it("labels signatures the way the dial did", () => {
    expect(KEYS.map(signatureLabel)).toEqual([
      "",
      "1♯",
      "2♯",
      "3♯",
      "4♯",
      "5♯",
      "6♭",
      "5♭",
      "4♭",
      "3♭",
      "2♭",
      "1♭",
    ]);
  });
});
