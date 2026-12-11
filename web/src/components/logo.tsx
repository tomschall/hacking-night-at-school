import Image from "next/image";
import { event } from "@/content/event";
import { cx } from "@/lib/cx";

/**
 * Wordmark. Campus: the "@" carries the WKS gold as a nod to where it all
 * started. Bern: owl portrait, blackletter and a coat-of-arms shaped "@".
 */
export function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#top"
      className={cx("group flex items-center gap-1", className)}
      aria-label={`${event.name} – ${event.cobranding}, zum Seitenanfang`}
    >
      <Image
        src="/brand/owl-avatar.webp"
        width={80}
        height={80}
        alt=""
        className="hidden size-5 shrink-0 rounded-full border-2 border-primary theme-bern:block"
      />
      <span className="flex flex-col gap-0.5 leading-none">
        <span className="font-display text-lg font-extrabold tracking-tight whitespace-nowrap">
          HackingNight
          <span className="mx-px inline-block rounded-emblem bg-accent px-0.5 text-fg-on-accent transition-transform duration-200 group-hover:-rotate-12">
            @
          </span>
          School
        </span>
        <span className="font-mono text-xs font-medium tracking-wide text-fg-muted uppercase">
          {event.cobranding}
        </span>
      </span>
    </a>
  );
}
