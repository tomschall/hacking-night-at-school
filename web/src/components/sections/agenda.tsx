import { event, features, flow, type FeatureIcon } from "@/content/event";
import { SectionHeader } from "@/components/section-header";
import { Icon, type IconName } from "@/components/ui/icon";
import { OpenModalButton } from "@/components/modals/modal-provider";

const featureIcon: Record<FeatureIcon, IconName> = {
  monitor: "monitor",
  chip: "chip",
  food: "food",
  people: "people",
};

export function Agenda() {
  return (
    <section id="ablauf" aria-labelledby="ablauf-title" className="bg-surface section-y">
      <div className="container-page flex flex-col gap-8 lg:gap-12">
        {/* ---- flow */}
        <div className="flex flex-col gap-4">
          <SectionHeader
            id="ablauf-title"
            index="02"
            eyebrow="Ablauf & Features"
            title="So läuft der Abend"
            intro={<p>{event.programNote}</p>}
          />
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {flow.map((s) => (
              <li
                key={s.step}
                className="flex flex-col gap-1 rounded-lg border-t-4 border-primary bg-bg p-3 shadow-sm"
              >
                <span className="font-mono text-2xl font-bold text-link">{s.step}</span>
                <h3 className="text-xl font-bold tracking-tight">{s.title}</h3>
                <p className="text-fg-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* ---- features */}
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight">Was erwartet euch?</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <li
                key={f.title}
                className="group flex flex-col gap-2 rounded-lg border-2 border-border bg-bg p-3 transition-[border-color,box-shadow,translate] duration-200 ease-snappy hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-hard"
              >
                <span className="grid size-7 place-items-center rounded-md bg-primary-soft text-primary-ink transition-colors group-hover:bg-primary group-hover:text-fg-on-primary">
                  <Icon name={featureIcon[f.icon]} size={28} />
                </span>
                <h3 className="text-lg leading-snug font-bold">{f.title}</h3>
                <p className="text-sm text-fg-muted">{f.text}</p>
              </li>
            ))}
          </ul>

          <aside
            aria-label="Wichtiger Hinweis"
            className="flex flex-col gap-2 rounded-lg bg-accent p-3 text-fg-on-accent sm:flex-row sm:items-center sm:justify-between md:p-4"
          >
            <p className="flex items-start gap-1.5 text-lg md:text-xl">
              <Icon name="laptop" size={32} className="shrink-0" />
              <span>
                <strong className="font-extrabold">Bitte mitbringen:</strong> {event.bringAlong}
              </span>
            </p>
            <OpenModalButton modal="topic" variant="outline" className="shrink-0">
              <Icon name="plus" size={20} />
              Thema einreichen
            </OpenModalButton>
          </aside>
        </div>
      </div>
    </section>
  );
}
