"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { CATEGORY_LABEL, seedTopics, type Topic, type TopicCategory } from "@/content/topics";
import { toggleVote, useOwnTopics, useVotes } from "@/lib/api";
import { cx } from "@/lib/cx";
import { SectionHeader } from "@/components/section-header";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { inputClasses } from "@/components/ui/field";
import { useModal } from "@/components/modals/modal-provider";
import { TOPIC_SUBMITTED_EVENT } from "@/components/modals/topic-form";

type Filter = "all" | TopicCategory;
type Sort = "popular" | "new";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Alle" },
  { value: "iet", label: "IET Use Cases" },
  { value: "own", label: "Eigene Ideen" },
];

const chip: Record<TopicCategory, string> = {
  iet: "bg-primary-soft text-primary-ink",
  own: "bg-accent-soft text-accent-ink",
};

export function PitchWall() {
  const ownTopics = useOwnTopics();
  const votes = useVotes();
  const { openModal } = useModal();

  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("popular");
  const [query, setQuery] = useState("");
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  // When a topic is pitched via the modal: make sure it is visible and highlighted.
  useEffect(() => {
    const onSubmitted = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setFilter((f) => (f === "iet" ? "all" : f));
      setSort("new");
      setQuery("");
      setHighlightId(id);
    };
    window.addEventListener(TOPIC_SUBMITTED_EVENT, onSubmitted);
    return () => window.removeEventListener(TOPIC_SUBMITTED_EVENT, onSubmitted);
  }, []);

  const ownIds = useMemo(() => new Set(ownTopics.map((t) => t.id)), [ownTopics]);
  const all = useMemo(() => [...ownTopics, ...seedTopics], [ownTopics]);
  const score = (t: Topic) => t.interest + (votes.includes(t.id) ? 1 : 0);

  const counts = {
    all: all.length,
    iet: all.filter((t) => t.category === "iet").length,
    own: all.filter((t) => t.category === "own").length,
  };

  const q = deferredQuery.trim().toLowerCase();
  const visible = all
    .filter((t) => filter === "all" || t.category === filter)
    .filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)),
    )
    .sort((a, b) =>
      sort === "new" ? b.createdAt.localeCompare(a.createdAt) : score(b) - score(a),
    );

  return (
    <section id="themen" aria-labelledby="themen-title" className="section-y">
      <div className="container-page flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            id="themen-title"
            index="03"
            eyebrow="Themen-Pitch"
            title="Die Pitch-Wall"
            intro={
              <p>
                Zum Einstieg sammeln wir gemeinsam Themen. Zeigt Interesse an Ideen, die euch reizen
                – oder pitcht euer eigenes Thema. Daraus bilden sich am Abend die Gruppen.
              </p>
            }
          />
          <Button
            size="md"
            className="self-start lg:self-auto"
            aria-haspopup="dialog"
            onClick={() => openModal("topic")}
          >
            <Icon name="plus" size={20} />
            Eigenes Thema einreichen
          </Button>
        </div>

        {/* ---- toolbar */}
        <div className="flex flex-col gap-2 rounded-lg border-2 border-border p-1 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Themen filtern" className="flex flex-wrap gap-0.5">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={cx(
                  "inline-flex h-5 items-center gap-1 rounded-pill px-2 text-sm font-semibold transition-colors",
                  filter === f.value
                    ? "bg-fg text-bg"
                    : "text-fg-muted hover:bg-surface-muted hover:text-fg",
                )}
              >
                {f.label}
                <span
                  className={cx(
                    "rounded-pill px-0.5 font-mono text-xs",
                    filter === f.value ? "bg-accent text-fg-on-accent" : "bg-surface-muted",
                  )}
                >
                  {counts[f.value]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex gap-1">
            <label className="relative flex-1 md:w-30 md:flex-none">
              <span className="sr-only">Themen durchsuchen</span>
              <Icon
                name="search"
                size={18}
                className="pointer-events-none absolute top-1/2 left-1.5 -translate-y-1/2 text-fg-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Suchen …"
                className={cx(inputClasses, "h-5 rounded-pill py-0 pl-4 text-sm")}
              />
            </label>
            <label>
              <span className="sr-only">Sortierung</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className={cx(inputClasses, "h-5 w-auto rounded-pill py-0 text-sm")}
              >
                <option value="popular">Beliebteste</option>
                <option value="new">Neueste</option>
              </select>
            </label>
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {visible.length} {visible.length === 1 ? "Thema" : "Themen"} angezeigt
        </p>

        {/* ---- topics */}
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((t) => {
            const voted = votes.includes(t.id);
            const isOwn = ownIds.has(t.id);
            const isNew = t.id === highlightId;
            return (
              <li key={t.id} id={`topic-${t.id}`} className="scroll-mt-12">
                <article
                  className={cx(
                    "flex h-full flex-col gap-1.5 rounded-lg border-2 bg-bg p-2.5 transition-shadow",
                    isNew ? "border-accent shadow-hard-accent" : "border-border shadow-card",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-0.5">
                    <span
                      className={cx(
                        "rounded-sm px-1 py-px font-mono text-xs font-semibold",
                        chip[t.category],
                      )}
                    >
                      {CATEGORY_LABEL[t.category]}
                    </span>
                    {isNew && (
                      <span className="animate-pop rounded-sm bg-accent px-1 py-px font-mono text-xs font-semibold text-fg-on-accent">
                        Neu
                      </span>
                    )}
                    {isOwn && !isNew && (
                      <span className="rounded-sm bg-surface-muted px-1 py-px font-mono text-xs text-fg">
                        Dein Pitch
                      </span>
                    )}
                    {t.example && (
                      <span className="ml-auto font-mono text-xs text-fg-muted">Beispiel</span>
                    )}
                  </div>

                  <h3 className="text-lg leading-snug font-bold">{t.title}</h3>
                  <p className="text-sm text-fg-muted">{t.description}</p>

                  <ul className="flex flex-wrap gap-1 font-mono text-xs text-fg-muted">
                    {t.tags.map((tag) => (
                      <li key={tag}>#{tag.replace(/\s/g, "")}</li>
                    ))}
                  </ul>

                  <div className="mt-auto flex items-end justify-between gap-1 border-t border-border pt-1.5">
                    <div className="flex flex-col text-xs">
                      <span className="font-semibold">{t.author}</span>
                      <span className="text-fg-muted">
                        {t.level}
                        {t.lookingForTeam && (
                          <span className="ml-0.5 font-semibold text-secondary-ink">
                            · Team gesucht
                          </span>
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-pressed={voted}
                      aria-label={`Interesse an «${t.title}»${voted ? " zurücknehmen" : " zeigen"} – ${score(t)} Interessierte`}
                      onClick={() => toggleVote(t.id)}
                      className={cx(
                        "inline-flex h-5 shrink-0 items-center gap-0.5 rounded-pill border-2 px-1.5 text-sm font-semibold transition-colors",
                        voted
                          ? "border-primary bg-primary text-fg-on-primary hover:bg-primary-hover"
                          : "border-border text-fg hover:border-primary hover:text-link",
                      )}
                    >
                      <Icon name={voted ? "check" : "spark"} size={16} />
                      <span className="font-mono">{score(t)}</span>
                      <span className="hidden sm:inline">{voted ? "Dabei" : "Interesse"}</span>
                    </button>
                  </div>
                </article>
              </li>
            );
          })}

          {/* add-card */}
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => openModal("topic")}
              className="flex h-full min-h-24 w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border-input p-3 text-fg-muted transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary-ink"
            >
              <Icon name="plus" size={32} />
              <span className="font-semibold">Dein Thema fehlt? Jetzt pitchen</span>
            </button>
          </li>
        </ul>

        {visible.length === 0 && (
          <p className="rounded-lg bg-surface p-3 text-center text-fg-muted">
            Keine Themen gefunden. Vielleicht ist das die Gelegenheit, deines einzureichen?
          </p>
        )}

        <p className="flex items-start gap-1 text-sm text-fg-muted">
          <Icon name="terminal" size={18} className="mt-0.5 shrink-0" />
          Die IET Use Cases werden aktuell gemeinsam mit der Abteilung IET vorbereitet. Die als
          «Beispiel» markierten Themen dienen der Illustration, bis das Programm feststeht.
        </p>
      </div>
    </section>
  );
}
