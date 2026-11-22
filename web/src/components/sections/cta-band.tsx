import { event } from "@/content/event";
import { Icon } from "@/components/ui/icon";
import { OpenModalButton } from "@/components/modals/modal-provider";
import { ShareButton } from "@/components/share-button";

export function CtaBand() {
  return (
    <section aria-labelledby="cta-title" className="surface-primary">
      <div className="container-page flex flex-col gap-4 py-8 md:py-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex max-w-text flex-col gap-1">
          <p className="font-mono text-xs font-medium tracking-wide text-fg-muted uppercase">
            {event.date.label} · {event.date.time}
          </p>
          <h2 id="cta-title" className="text-3xl font-extrabold tracking-tight">
            Seid ihr dabei?
          </h2>
          <p className="text-lg text-fg-muted">
            Damit wir besser planen können, nehmt den Termin doch bereits jetzt an. Die Einladung
            dürft ihr gerne an weitere Interessierte weiterleiten.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
          <OpenModalButton modal="register" variant="accent" size="lg">
            Termin annehmen
            <Icon name="arrowRight" size={20} />
          </OpenModalButton>
          <ShareButton variant="outline" />
        </div>
      </div>
    </section>
  );
}
