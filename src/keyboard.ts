import { midi, mod12, spell, type Note } from "./theory";

/** White-key pitch classes: C D E F G A B. */
const IS_WHITE = [true, false, true, false, true, true, false, true, false, true, false, true];
/** White keys that have a black key immediately above them: C D F G A. */
const HAS_BLACK_AFTER = [true, false, true, false, false, true, false, true, false, true, false, false];

export interface KeyMark {
  kind: "tonic" | "scale" | "chord";
  label: string;
}

export interface BlackKeyPlacement {
  midi: number;
  /** Percent of the keyboard width. */
  left: number;
  width: number;
}

export function keyboardLayout(from: number, to: number): {
  whites: number[];
  blacks: BlackKeyPlacement[];
} {
  const whites: number[] = [];
  for (let note = from; note <= to; note++) {
    if (IS_WHITE[mod12(note)]) whites.push(note);
  }
  const whiteWidth = 100 / whites.length;
  const blackWidth = whiteWidth * 0.62;
  const blacks = whites
    .map((white, index) => ({ white, index }))
    .filter(({ white }) => HAS_BLACK_AFTER[mod12(white)] && white + 1 <= to)
    .map(({ white, index }) => ({
      midi: white + 1,
      left: (index + 1) * whiteWidth - blackWidth / 2,
      width: blackWidth,
    }));
  return { whites, blacks };
}

/** First note is the tonic color; the rest are scale tones or chord tones. */
export function marksFor(notes: Note[], rest: "scale" | "chord"): Record<number, KeyMark> {
  const marks: Record<number, KeyMark> = {};
  notes.forEach((note, index) => {
    marks[midi(note)] = {
      kind: index === 0 ? "tonic" : rest,
      label: spell(note),
    };
  });
  return marks;
}
