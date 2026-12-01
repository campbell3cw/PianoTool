import { keyboardLayout, type KeyMark } from "../keyboard";

function toneClass(mark: KeyMark | undefined): string {
  if (!mark) return "";
  return `mark-${mark.kind}`;
}

export function Piano({
  from,
  to,
  marks,
  size = "lg",
  onPress,
}: {
  from: number;
  to: number;
  marks: Record<number, KeyMark>;
  size?: "lg" | "sm";
  onPress?: (midi: number) => void;
}) {
  const { whites, blacks } = keyboardLayout(from, to);
  const Tag = onPress ? "button" : "div";

  return (
    <div className={`piano piano-${size}`}>
      <div className="piano-whites">
        {whites.map((note) => {
          const mark = marks[note];
          return (
            <Tag
              key={note}
              {...(onPress
                ? {
                    type: "button" as const,
                    onClick: () => onPress(note),
                    "aria-label": mark ? `Play ${mark.label}` : "Play key",
                  }
                : {})}
              className={`key key-white ${mark ? toneClass(mark) : "key-plain-white"}`}
            >
              {mark?.label ? <span className="key-label key-label-white">{mark.label}</span> : null}
            </Tag>
          );
        })}
      </div>
      <div className="piano-blacks">
        {blacks.map((key) => {
          const mark = marks[key.midi];
          return (
            <Tag
              key={key.midi}
              {...(onPress
                ? {
                    type: "button" as const,
                    onClick: () => onPress(key.midi),
                    "aria-label": mark ? `Play ${mark.label}` : "Play key",
                  }
                : {})}
              style={{ left: `${key.left}%`, width: `${key.width}%` }}
              className={`key key-black ${mark ? toneClass(mark) : "key-plain-black"}`}
            >
              {mark?.label ? <span className="key-label key-label-black">{mark.label}</span> : null}
            </Tag>
          );
        })}
      </div>
    </div>
  );
}
