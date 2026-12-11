import Image from "next/image";
import { event } from "@/content/event";
import { Icon, type IconName } from "@/components/ui/icon";
import { OpenModalButton } from "@/components/modals/modal-provider";

const facts: { icon: IconName; label: string; value: string; detail?: string }[] = [
  { icon: "calendar", label: "Datum", value: event.date.label },
  { icon: "clock", label: "Zeit", value: event.date.time },
  {
    icon: "pin",
    label: "Ort",
    value: `gibb Bern, ${event.venue.room}`,
    detail: `${event.venue.street}, ${event.venue.zip} ${event.venue.city}`,
  },
];

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden surface-inverse"
    >
      {/* decoration */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-grid [mask-image:linear-gradient(to_bottom,black_40%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 -z-10 size-[40rem] rounded-full bg-primary opacity-30 blur-3xl"
      />

      <div className="container-page flex flex-col gap-6 pt-8 pb-6 md:pt-14 md:pb-8">
        <p className="inline-flex w-fit items-center gap-1 rounded-pill border border-border bg-surface px-1.5 py-0.5 font-mono text-xs font-medium tracking-wide text-fg uppercase">
          <span className="size-1 rounded-full bg-accent" aria-hidden="true" />
          {event.badge}
        </p>

        <h1 id="hero-title" className="text-display font-extrabold tracking-display">
          <span className="font-display">
            HackingNight
            <wbr />
            <span className="text-accent">@</span>School
          </span>{" "}
          – <span className="block text-fg-muted md:inline">Tüfteln, Coden &amp; Austauschen.</span>
        </h1>

        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-4 lg:col-span-7 theme-bern:lg:col-span-6">
            <p className="max-w-text text-lg text-fg-muted md:text-xl">{event.subheadline}</p>
            <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap">
              <OpenModalButton modal="register" variant="accent" size="lg">
                Platz reservieren / Termin annehmen
                <Icon name="arrowRight" size={20} />
              </OpenModalButton>
              <OpenModalButton modal="topic" variant="outline" size="lg">
                <Icon name="plus" size={20} />
                Eigenes Thema einreichen
              </OpenModalButton>
            </div>
          </div>

          {/* theme "bern": the logo illustration */}
          <figure className="hidden lg:col-span-6 theme-bern:block">
            <div className="rounded-lg border border-border bg-surface p-1 shadow-hard-accent">
              <Image
                src="/brand/hackingnight-bern-1600.webp"
                width={1600}
                height={900}
                alt="Eine Eule mit Doktorhut, roter Brille, Laptop und Schraubenzieher reitet auf einem Berner Bären über der Altstadt von Bern mit Münster, Bundeshaus und Aare."
                className="h-auto w-full rounded-md"
              />
            </div>
            <figcaption className="mt-1 font-mono text-xs text-fg-muted">
              Eule &amp; Bär über Bern · {event.edition}
            </figcaption>
          </figure>

          {/* theme "campus": terminal teaser */}
          <div
            aria-hidden="true"
            className="hidden rounded-lg border border-border bg-surface p-2 font-mono text-sm shadow-hard-accent lg:col-span-5 theme-campus:lg:block"
          >
            <div className="mb-1.5 flex gap-0.5">
              <span className="size-1 rounded-full bg-danger" />
              <span className="size-1 rounded-full bg-accent" />
              <span className="size-1 rounded-full bg-success" />
            </div>
            <p>
              <span className="text-accent">$</span> hackingnight --edition 3
            </p>
            <p className="text-fg-muted">→ origin: WKS KV Bildung (2×) ✓</p>
            <p className="text-fg-muted">→ host: gibb Berufsfachschule Bern</p>
            <p className="text-fg-muted">→ start: 2026-12-11 18:00</p>
            <p className="text-fg-muted">
              → end: open_end
              <span className="ml-0.5 inline-block h-[1em] w-1 translate-y-0.5 animate-blink bg-accent" />
            </p>
          </div>
        </div>

        {/* key facts bar */}
        <dl className="grid overflow-hidden rounded-lg border border-border bg-surface md:grid-cols-3">
          {facts.map((f, i) => (
            <div
              key={f.label}
              className={
                i > 0
                  ? "flex gap-1.5 border-t border-border p-2 md:border-t-0 md:border-l md:p-3"
                  : "flex gap-1.5 p-2 md:p-3"
              }
            >
              <Icon name={f.icon} className="mt-0.5 shrink-0 text-accent" />
              <div>
                <dt className="font-mono text-xs tracking-wide text-fg-muted uppercase">
                  {f.label}
                </dt>
                <dd className="text-lg font-bold">{f.value}</dd>
                {f.detail && <dd className="text-sm text-fg-muted">{f.detail}</dd>}
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
