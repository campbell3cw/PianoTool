import type { ReactNode } from "react";

export function Panel({
  title,
  caption,
  action,
  children,
}: {
  title: string;
  caption?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          {caption ? <p className="caption">{caption}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PlayButton({
  label,
  onClick,
  tone = "solid",
}: {
  label: string;
  onClick: () => void;
  tone?: "solid" | "ghost";
}) {
  return (
    <button type="button" className={`play play-${tone}`} onClick={onClick}>
      <span aria-hidden="true">▶</span>
      {label}
    </button>
  );
}
