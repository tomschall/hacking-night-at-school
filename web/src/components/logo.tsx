import { event } from "@/content/event";
import { cx } from "@/lib/cx";

/** Wordmark: the "@" carries the WKS gold as a nod to where it all started. */
export function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#top"
      className={cx("group flex flex-col gap-0.5 leading-none", className)}
      aria-label={`${event.name} – ${event.cobranding}, zum Seitenanfang`}
    >
      <span className="text-lg font-extrabold tracking-tight">
        HackingNight
        <span className="mx-px inline-block rounded-sm bg-accent px-0.5 text-fg-on-accent transition-transform duration-200 group-hover:-rotate-12">
          @
        </span>
        School
      </span>
      <span className="font-mono text-xs font-medium tracking-wide text-fg-muted uppercase">
        {event.cobranding}
      </span>
    </a>
  );
}
