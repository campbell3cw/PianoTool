import { circlePoint } from "../circle";
import { KEYS, signatureLabel, type KeyId } from "../theory";

export function CircleOfFifths({
  activeId,
  onSelect,
}: {
  activeId: KeyId;
  onSelect: (id: KeyId) => void;
}) {
  return (
    <div className="circle-wrap">
      <svg viewBox="0 0 300 300" role="group" aria-label="Circle of fifths">
        {KEYS.map((key, index) => {
          const center = circlePoint(index, KEYS.length, 108);
          const signature = circlePoint(index, KEYS.length, 140);
          const active = key.id === activeId;
          const lines = key.label.split(" / ");
          const accidentals = signatureLabel(key);
          return (
            <g
              key={key.id}
              className="cof-key"
              role="button"
              tabIndex={0}
              aria-label={key.label}
              aria-pressed={active}
              focusable="true"
              onClick={() => onSelect(key.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(key.id);
                }
              }}
            >
              <circle
                cx={center.x}
                cy={center.y}
                r={17}
                className={active ? "fill-tonic" : "fill-surface"}
                stroke="currentColor"
                strokeOpacity={active ? 0 : 0.28}
              />
              {lines.length === 1 ? (
                <text
                  x={center.x}
                  y={center.y + 4}
                  textAnchor="middle"
                  fontSize={12}
                  className={active ? "fill-ink" : "fill-current"}
                >
                  {lines[0]}
                </text>
              ) : (
                lines.map((line, lineIndex) => (
                  <text
                    key={line}
                    x={center.x}
                    y={center.y + (lineIndex === 0 ? -1 : 9)}
                    textAnchor="middle"
                    fontSize={9}
                    className={active ? "fill-ink" : "fill-current"}
                  >
                    {line}
                  </text>
                ))
              )}
              {accidentals ? (
                <text
                  x={signature.x}
                  y={signature.y + 3}
                  textAnchor="middle"
                  fontSize={12}
                  className="fill-current font-script"
                  opacity={0.75}
                >
                  {accidentals}
                </text>
              ) : null}
            </g>
          );
        })}
        <text
          x={150}
          y={154}
          textAnchor="middle"
          className="fill-current font-script"
          fontSize={14}
          opacity={0.6}
        >
          circle of fifths
        </text>
      </svg>
    </div>
  );
}
