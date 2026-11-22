import { SectionHeader } from "@/components/section-header";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";

const editions = [
  { n: "01", host: "WKS KV Bildung", note: "Die Premiere" },
  { n: "02", host: "WKS KV Bildung", note: "Erfolgreiche Fortsetzung" },
  {
    n: "03",
    host: "gibb Berufsfachschule Bern",
    note: "11.12.2026 – erstmals an der gibb",
    current: true,
  },
];

export function About() {
  return (
    <section id="event" aria-labelledby="event-title" className="section-y">
      <div className="container-page grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionHeader
            id="event-title"
            index="01"
            eyebrow="Worum geht es?"
            title="Ein offener Treffpunkt für alle, die gerne tüfteln."
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-7">
          <p className="text-xl leading-snug font-medium">
            Die HackingNight@School ist ein offener Treffpunkt für alle Technik- und IT-Begeisterten
            im schulischen Umfeld.
          </p>
          <p className="text-lg text-fg-muted">
            Zum Einstieg sammeln wir gemeinsam Themen. Daraus bilden sich Gruppen, die den Abend
            über tüfteln, ausprobieren und Lösungen weiterentwickeln. Für Abwechslung zwischendurch
            sorgen Breakout-Sessions.
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            <article className="flex flex-col gap-1.5 rounded-lg bg-primary-soft p-3 text-primary-ink">
              <Icon name="chip" size={32} />
              <h3 className="text-xl font-bold tracking-tight">Use Cases aus der Praxis</h3>
              <p>
                Vorbereitet in enger Zusammenarbeit mit der Abteilung für Informations- und
                Energietechnik (IET) der gibb – spannende Themen direkt aus der Praxis.
              </p>
            </article>
            <article className="flex flex-col gap-1.5 rounded-lg bg-accent-soft p-3 text-fg">
              <Icon name="spark" size={32} className="text-accent-ink" />
              <h3 className="text-xl font-bold tracking-tight">Eure eigenen Ideen</h3>
              <p>
                Eure eigenen Ideen und Themen sind genauso willkommen. Bringt mit, was euch gerade
                beschäftigt – und findet Mitstreitende dafür.
              </p>
            </article>
          </div>

          {/* Homage: from WKS to gibb */}
          <div className="mt-2 rounded-lg border-2 border-border p-3">
            <h3 className="font-mono text-xs font-medium tracking-wide text-fg-muted uppercase">
              Von der WKS an die gibb
            </h3>
            <ol className="mt-2 grid gap-2 sm:grid-cols-3">
              {editions.map((e) => (
                <li
                  key={e.n}
                  aria-current={e.current ? "step" : undefined}
                  className={cx(
                    "flex flex-col gap-0.5 border-l-4 pl-1.5",
                    e.current ? "border-primary" : "border-accent",
                  )}
                >
                  <span
                    className={cx(
                      "font-mono text-2xl font-bold",
                      e.current ? "text-link" : "text-accent-ink",
                    )}
                  >
                    {e.n}
                  </span>
                  <span className="font-semibold">{e.host}</span>
                  <span className="text-sm text-fg-muted">{e.note}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-sm text-fg-muted">
              Die WKS KV Bildung hat den Anlass bereits zweimal mit grossem Erfolg durchgeführt –
              herzlichen Dank dafür!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
