import { staffLayout } from "../staff";
import type { Note } from "../theory";

export function Staff({
  notes,
  stacked = false,
  height = 120,
}: {
  notes: Note[];
  stacked?: boolean;
  height?: number;
}) {
  const layout = staffLayout(notes, stacked, height);
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="staff"
      role="img"
      aria-label="Notes on the treble staff"
    >
      {layout.lines.map((y) => (
        <line
          key={y}
          x1={12}
          x2={layout.width - 12}
          y1={y}
          y2={y}
          stroke="currentColor"
          strokeOpacity={0.45}
          strokeWidth={1}
        />
      ))}
      <text
        x={layout.clef.x}
        y={layout.clef.y}
        fontSize={layout.clef.fontSize}
        fill="currentColor"
        fillOpacity={0.85}
      >
        𝄞
      </text>
      {layout.notes.map((laid, index) => (
        <g key={`${laid.note.letter}-${laid.note.acc}-${laid.note.octave}-${index}`}>
          {laid.ledgers.map((y) => (
            <line
              key={y}
              x1={laid.x - 11}
              x2={laid.x + 11}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity={0.45}
              strokeWidth={1}
            />
          ))}
          <ellipse
            cx={laid.x}
            cy={laid.y}
            rx={7.2}
            ry={5.4}
            fill="currentColor"
            transform={`rotate(-18 ${laid.x} ${laid.y})`}
          />
          {laid.accidental ? (
            <text x={laid.x - 13} y={laid.y + 5} fontSize={16} textAnchor="end" fill="currentColor">
              {laid.accidental}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}
