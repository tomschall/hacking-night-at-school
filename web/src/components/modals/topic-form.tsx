"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { LEVELS, TOPIC_TAGS, type Level, type Topic, type TopicTag } from "@/content/topics";
import { PERSISTENCE_MODE, submitTopic } from "@/lib/api";
import { cx } from "@/lib/cx";
import { Button } from "@/components/ui/button";
import { Choice, Field, inputClasses } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { DemoNotice } from "./demo-notice";

export const TOPIC_SUBMITTED_EVENT = "hn:topic-submitted";

const TITLE_MAX = 80;
const DESC_MIN = 20;
const DESC_MAX = 280;
const TAGS_MAX = 3;

interface Values {
  title: string;
  description: string;
  tags: TopicTag[];
  level: Level;
  author: string;
  lookingForTeam: boolean;
}
type Errors = Partial<Record<keyof Values, string>>;

const initial: Values = {
  title: "",
  description: "",
  tags: [],
  level: "Alle",
  author: "",
  lookingForTeam: true,
};

function validate(v: Values): Errors {
  const e: Errors = {};
  const title = v.title.trim();
  const desc = v.description.trim();
  if (title.length < 4) e.title = "Gib deinem Thema einen kurzen, prägnanten Titel.";
  else if (title.length > TITLE_MAX) e.title = `Maximal ${TITLE_MAX} Zeichen.`;
  if (desc.length < DESC_MIN)
    e.description = `Beschreibe dein Thema in mindestens ${DESC_MIN} Zeichen.`;
  else if (desc.length > DESC_MAX) e.description = `Maximal ${DESC_MAX} Zeichen.`;
  if (v.tags.length === 0) e.tags = "Wähle mindestens ein Stichwort.";
  return e;
}

export function TopicForm({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState<Topic | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleTag = (tag: TopicTag) => {
    const has = values.tags.includes(tag);
    if (!has && values.tags.length >= TAGS_MAX) return;
    set("tags", has ? values.tags.filter((t) => t !== tag) : [...values.tags, tag]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    // commit errors synchronously so the first invalid field can receive focus
    flushSync(() => setErrors(found));
    if (Object.keys(found).length > 0) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    startTransition(async () => {
      const topic = await submitTopic({
        title: values.title.trim(),
        description: values.description.trim(),
        tags: values.tags,
        level: values.level,
        author: values.author.trim() || "Anonym",
        lookingForTeam: values.lookingForTeam,
      });
      window.dispatchEvent(new CustomEvent(TOPIC_SUBMITTED_EVENT, { detail: topic.id }));
      setSubmitted(topic);
    });
  };

  // ---------------------------------------------------------------- success
  if (submitted) {
    const goToWall = () => {
      onClose();
      requestAnimationFrame(() =>
        document
          .getElementById(`topic-${submitted.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
    };
    return (
      <div role="status" aria-live="polite" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-7 shrink-0 animate-pop place-items-center rounded-full bg-accent text-fg-on-accent">
            <Icon name="spark" size={28} />
          </span>
          <div>
            <p className="text-xl font-bold tracking-tight">Danke für deinen Pitch!</p>
            <p className="text-fg-muted">
              «{submitted.title}» hängt jetzt an der Pitch-Wall. Am Abend bilden sich daraus die
              Gruppen.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-1 border-t border-border pt-2 sm:flex-row sm:justify-end">
          <Button
            variant="ghost"
            onClick={() => {
              setValues(initial);
              setSubmitted(null);
            }}
          >
            Weiteres Thema einreichen
          </Button>
          <Button onClick={goToWall}>
            Zur Pitch-Wall
            <Icon name="arrowRight" size={20} />
          </Button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- form
  const descLength = values.description.trim().length;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-2.5">
      <p className="text-fg-muted">
        Neben den IET Use Cases sind eure eigenen Ideen genauso willkommen. Was möchtest du an der
        HackingNight ausprobieren, bauen oder verstehen?
      </p>

      <Field
        label="Titel"
        error={errors.title}
        hint={`Kurz und knackig, max. ${TITLE_MAX} Zeichen`}
      >
        {(a) => (
          <input
            {...a}
            maxLength={TITLE_MAX + 20}
            placeholder="z. B. Retro-Game auf dem Mikrocontroller"
            className={inputClasses}
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
          />
        )}
      </Field>

      <Field
        label="Worum geht’s?"
        error={errors.description}
        hint={`${descLength}/${DESC_MAX} Zeichen · Was ist das Ziel, was braucht ihr dafür?`}
      >
        {(a) => (
          <textarea
            {...a}
            rows={4}
            className={cx(inputClasses, "resize-y")}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
          />
        )}
      </Field>

      <fieldset aria-describedby={errors.tags ? "tags-error" : "tags-hint"}>
        <legend className="mb-0.5 text-sm font-semibold">Stichworte</legend>
        <div className="flex flex-wrap gap-1">
          {TOPIC_TAGS.map((tag) => {
            const active = values.tags.includes(tag);
            const disabled = !active && values.tags.length >= TAGS_MAX;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                aria-invalid={errors.tags && values.tags.length === 0 ? true : undefined}
                disabled={disabled}
                onClick={() => toggleTag(tag)}
                className={cx(
                  "inline-flex h-5 items-center gap-0.5 rounded-pill border-2 px-1.5 text-sm font-medium transition-colors disabled:opacity-40",
                  active
                    ? "border-primary bg-primary text-fg-on-primary"
                    : "border-border text-fg hover:border-fg",
                )}
              >
                {active && <Icon name="check" size={16} />}
                {tag}
              </button>
            );
          })}
        </div>
        {errors.tags ? (
          <p id="tags-error" className="mt-0.5 text-xs font-semibold text-danger-ink">
            {errors.tags}
          </p>
        ) : (
          <p id="tags-hint" className="mt-0.5 text-xs text-fg-muted">
            1 bis {TAGS_MAX} Stichworte
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-0.5 text-sm font-semibold">Für wen passt das Thema?</legend>
        <div className="grid gap-1 sm:grid-cols-3">
          {LEVELS.map((l) => (
            <Choice
              key={l}
              type="radio"
              name="level"
              value={l}
              checked={values.level === l}
              onChange={() => set("level", l)}
            >
              {l}
            </Choice>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-2 sm:grid-cols-2 sm:items-end">
        <Field label="Dein Name" optional hint="Leer lassen für anonym">
          {(a) => (
            <input
              {...a}
              autoComplete="name"
              className={inputClasses}
              value={values.author}
              onChange={(e) => set("author", e.target.value)}
            />
          )}
        </Field>
        <Choice
          type="checkbox"
          name="lookingForTeam"
          checked={values.lookingForTeam}
          onChange={() => set("lookingForTeam", !values.lookingForTeam)}
        >
          Ich suche Mitstreitende
        </Choice>
      </div>

      {PERSISTENCE_MODE === "local" && <DemoNotice />}

      <div className="sticky bottom-0 -mb-3 flex flex-col-reverse gap-1 border-t border-border bg-bg pt-2 pb-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>
          Abbrechen
        </Button>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Wird gesendet …" : "Thema pitchen"}
          {!pending && <Icon name="spark" size={20} />}
        </Button>
      </div>
    </form>
  );
}
