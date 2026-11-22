import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export function SectionHeader({
  index,
  eyebrow,
  title,
  intro,
  id,
  className,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <header className={cx("flex max-w-text flex-col gap-2", className)}>
      <p className="flex items-center gap-1 font-mono text-xs font-medium tracking-wide text-fg-muted uppercase">
        <span className="text-link">{index}</span>
        <span aria-hidden="true" className="h-px w-3 bg-border-strong" />
        {eyebrow}
      </p>
      <h2 id={id} className="text-3xl font-extrabold tracking-tight">
        {title}
      </h2>
      {intro && <div className="text-lg text-fg-muted">{intro}</div>}
    </header>
  );
}
