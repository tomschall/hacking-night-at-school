import { event } from "@/content/event";
import { SectionHeader } from "@/components/section-header";
import { Icon } from "@/components/ui/icon";
import { CalendarButton } from "@/components/calendar-button";
import { ThemeSwitch } from "@/components/theme-switch";

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("");

export function Organizers() {
  const { venue, postal } = event;

  return (
    <footer id="ok" aria-labelledby="ok-title" className="relative isolate surface-inverse">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-grid [mask-image:linear-gradient(to_top,black,transparent_70%)]"
      />

      <div className="container-page grid gap-6 section-y lg:grid-cols-12 lg:gap-8">
        {/* ---- OK */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <SectionHeader
            id="ok-title"
            index="04"
            eyebrow="OK & Ort"
            title="OK HackingNight@School"
            intro={<p>Wir freuen uns auf einen spannenden Abend mit euch!</p>}
          />
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {event.organizers.map((p) => (
              <li
                key={p.name}
                className="flex items-center gap-1.5 rounded-lg border border-border bg-surface p-2"
              >
                <span
                  aria-hidden="true"
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-accent font-mono text-sm font-bold text-fg-on-accent"
                >
                  {initials(p.name)}
                </span>
                <span className="flex flex-col">
                  <span className="font-bold">{p.name}</span>
                  <span className="text-sm text-fg-muted">{p.role}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* ---- venue */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <address className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3 not-italic shadow-hard-accent">
            <p className="flex items-center gap-1 font-mono text-xs font-medium tracking-wide text-accent uppercase">
              <Icon name="pin" size={18} />
              Ort
            </p>
            <p className="text-xl leading-snug font-bold">
              {venue.name}
              <br />
              {venue.room}
            </p>
            <p className="text-fg-muted">
              {venue.street}
              <br />
              {venue.zip} {venue.city}
            </p>
            <p className="text-sm text-fg-muted">
              {event.date.label}
              <br />
              {event.date.time}
            </p>
            <div className="flex flex-col gap-1 pt-1 sm:flex-row sm:flex-wrap">
              <a
                href={venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 items-center justify-center gap-1 rounded-pill border-2 border-border-strong px-3 font-semibold whitespace-nowrap transition-colors hover:bg-fg hover:text-bg"
              >
                Karte öffnen
                <Icon name="external" size={18} />
                <span className="sr-only">(öffnet in neuem Tab)</span>
              </a>
              <CalendarButton />
            </div>
          </address>

          <address className="text-sm text-fg-muted not-italic">
            <span className="font-semibold text-fg">Postadresse</span>
            <br />
            {postal.name}
            <br />
            {postal.lines.join(" · ")}
            <br />
            <a
              href={postal.webUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link underline underline-offset-4 hover:no-underline"
            >
              {postal.web}
            </a>
          </address>
        </div>

        {/* ---- claim */}
        <p className="border-t border-border pt-4 text-3xl font-extrabold tracking-tight lg:col-span-12">
          {event.claim.split(". ").map((part, i, arr) => (
            <span key={part} className={i === arr.length - 1 ? "text-accent" : undefined}>
              {part}
              {i < arr.length - 1 ? ". " : ""}
            </span>
          ))}
        </p>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-1 py-3 text-sm text-fg-muted md:flex-row md:items-center md:justify-between">
          <p>
            © 2026 {postal.name} · {event.name} · {event.edition}
          </p>
          <p>Mit Dank an die WKS KV Bildung Bern für die ersten zwei Ausgaben.</p>
          <ThemeSwitch />
          <a href="#top" className="text-link underline underline-offset-4 hover:no-underline">
            Nach oben ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
