import { diatonicIndex, spellAccidental, type Note } from "./theory";

/** Distance between staff lines, in SVG units. E4 sits on the bottom line. */
export const STAFF_LINE_GAP = 12;
const E4 = diatonicIndex({ letter: 2, acc: 0, octave: 4 });

export interface LaidNote {
  note: Note;
  x: number;
  y: number;
  accidental: string;
  ledgers: number[];
}

export interface StaffLayout {
  width: number;
  height: number;
  lines: number[];
  clef: { x: number; y: number; fontSize: number };
  notes: LaidNote[];
}

function ledgerLines(noteY: number, topLine: number): number[] {
  const gap = STAFF_LINE_GAP;
  const lines: number[] = [];
  for (let y = topLine - gap; y >= noteY - 1; y -= gap) lines.push(y);
  for (let y = topLine + 5 * gap; y <= noteY + 1; y += gap) lines.push(y);
  return lines;
}

export function staffLayout(notes: Note[], stacked = false, height = 120): StaffLayout {
  const gap = STAFF_LINE_GAP;
  const mid = height / 2;
  const topLine = mid - 24;
  const step = stacked ? 0 : 40;
  const width = stacked ? 150 : 74 + step * notes.length + 30;
  return {
    width,
    height,
    lines: [0, 1, 2, 3, 4].map((index) => topLine + index * gap),
    clef: { x: 16, y: topLine + 4.4 * gap, fontSize: gap * 4.3 },
    notes: notes.map((note, index) => {
      const y = mid + 24 - (diatonicIndex(note) - E4) * (gap / 2);
      const x = stacked ? 96 : 74 + index * step;
      return {
        note,
        x,
        y,
        accidental: spellAccidental(note.acc),
        ledgers: ledgerLines(y, topLine),
      };
    }),
  };
}
