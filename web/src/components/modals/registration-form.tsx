"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { event } from "@/content/event";
import {
  DIETS,
  PERSISTENCE_MODE,
  ROLES,
  cancelRegistration,
  registerAttendee,
  useRegistration,
  type Diet,
  type Role,
} from "@/lib/api";
import { downloadIcs } from "@/lib/calendar";
import { Button } from "@/components/ui/button";
import { Choice, Field, inputClasses } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { ShareButton } from "@/components/share-button";
import { DemoNotice } from "./demo-notice";

interface Values {
  name: string;
  email: string;
  role: Role | "";
  organisation: string;
  diet: Diet;
  bringsLaptop: boolean;
  wantsToPitch: boolean;
}

type Errors = Partial<Record<keyof Values, string>>;

const initial: Values = {
  name: "",
  email: "",
  role: "",
  organisation: "",
  diet: "Alles",
  bringsLaptop: false,
  wantsToPitch: false,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Values): Errors {
  const errors: Errors = {};
  if (v.name.trim().length < 2) errors.name = "Bitte gib deinen Namen an.";
  if (!EMAIL.test(v.email.trim())) errors.email = "Bitte gib eine gültige E-Mail-Adresse an.";
  if (!v.role) errors.role = "Bitte wähle aus, in welcher Rolle du dabei bist.";
  if (!v.bringsLaptop)
    errors.bringsLaptop = "Bitte bestätige, dass du deinen eigenen Laptop mitbringst.";
  return errors;
}

export function RegistrationForm({
  onClose,
  onPitchTopic,
}: {
  onClose: () => void;
  onPitchTopic: () => void;
}) {
  const registration = useRegistration();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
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
      await registerAttendee({
        name: values.name.trim(),
        email: values.email.trim(),
        role: values.role as Role,
        organisation: values.organisation.trim(),
        diet: values.diet,
        bringsLaptop: true,
        wantsToPitch: values.wantsToPitch,
      });
    });
  };

  // ---------------------------------------------------------------- success
  if (registration) {
    const firstName = registration.name.split(" ")[0];
    return (
      <div role="status" aria-live="polite" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-7 shrink-0 animate-pop place-items-center rounded-full bg-success text-fg">
            <Icon name="check" size={28} strokeWidth={2.5} />
          </span>
          <div>
            <p className="text-xl font-bold tracking-tight">Platz gesichert, {firstName}!</p>
            <p className="text-fg-muted">Wir freuen uns auf einen spannenden Abend mit dir.</p>
          </div>
        </div>

        <dl className="grid gap-1 rounded-lg bg-surface p-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-mono text-xs text-fg-muted uppercase">Datum</dt>
            <dd className="font-semibold">{event.date.label}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs text-fg-muted uppercase">Zeit</dt>
            <dd className="font-semibold">{event.date.time}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs text-fg-muted uppercase">Ort</dt>
            <dd className="font-semibold">
              {event.venue.room}, {event.venue.street}
            </dd>
          </div>
        </dl>

        <p className="flex items-start gap-1 rounded-lg bg-accent-soft p-2 text-sm text-fg">
          <Icon name="laptop" className="mt-0.5 shrink-0 text-accent-ink" />
          <span>
            <strong>Bitte mitbringen:</strong> {event.bringAlong}
          </span>
        </p>

        <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap">
          <Button onClick={downloadIcs}>
            <Icon name="download" size={20} />
            In Kalender speichern
          </Button>
          {registration.wantsToPitch && (
            <Button variant="accent" onClick={onPitchTopic}>
              <Icon name="spark" size={20} />
              Thema einreichen
            </Button>
          )}
          <ShareButton variant="outline" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1 border-t border-border pt-2">
          <button
            type="button"
            onClick={() => void cancelRegistration()}
            className="text-sm text-fg-muted underline underline-offset-4 hover:text-danger-ink"
          >
            Anmeldung zurückziehen
          </button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Schliessen
          </Button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- form
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-2.5">
      <p className="text-fg-muted">
        Damit wir besser planen können: Nimm den Termin schon jetzt an. Das detaillierte Programm
        folgt zu gegebener Zeit.
      </p>

      {hasErrors && (
        <p role="alert" className="rounded-md bg-danger-soft px-2 py-1 text-sm text-danger-ink">
          Bitte prüfe die markierten Felder.
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="Vor- und Nachname" error={errors.name}>
          {(a) => (
            <input
              {...a}
              autoComplete="name"
              className={inputClasses}
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
            />
          )}
        </Field>
        <Field label="E-Mail" error={errors.email}>
          {(a) => (
            <input
              {...a}
              type="email"
              inputMode="email"
              autoComplete="email"
              className={inputClasses}
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
            />
          )}
        </Field>
        <Field label="Ich bin dabei als" error={errors.role}>
          {(a) => (
            <select
              {...a}
              className={inputClasses}
              value={values.role}
              onChange={(e) => set("role", e.target.value as Role)}
            >
              <option value="" disabled>
                Bitte wählen …
              </option>
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Schule / Organisation" optional>
          {(a) => (
            <>
              <input
                {...a}
                list="organisations"
                autoComplete="organization"
                className={inputClasses}
                value={values.organisation}
                onChange={(e) => set("organisation", e.target.value)}
              />
              <datalist id="organisations">
                <option value="gibb Berufsfachschule Bern" />
                <option value="WKS KV Bildung Bern" />
              </datalist>
            </>
          )}
        </Field>
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend className="mb-0.5 text-sm font-semibold">Food & Drinks – Ernährung</legend>
        <div className="grid grid-cols-3 gap-1">
          {DIETS.map((d) => (
            <Choice
              key={d}
              type="radio"
              name="diet"
              value={d}
              checked={values.diet === d}
              onChange={() => set("diet", d)}
            >
              {d}
            </Choice>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1">
        <Choice
          type="checkbox"
          name="bringsLaptop"
          checked={values.bringsLaptop}
          onChange={() => set("bringsLaptop", !values.bringsLaptop)}
          invalid={Boolean(errors.bringsLaptop)}
          describedBy={errors.bringsLaptop ? "laptop-error" : undefined}
        >
          Ich bringe meinen eigenen Laptop mit.
        </Choice>
        {errors.bringsLaptop && (
          <p id="laptop-error" className="text-xs font-semibold text-danger-ink">
            {errors.bringsLaptop}
          </p>
        )}
        <Choice
          type="checkbox"
          name="wantsToPitch"
          checked={values.wantsToPitch}
          onChange={() => set("wantsToPitch", !values.wantsToPitch)}
        >
          Ich habe ein Thema im Gepäck und möchte es pitchen.
        </Choice>
      </div>

      {PERSISTENCE_MODE === "local" && <DemoNotice />}

      <div className="sticky bottom-0 -mb-3 flex flex-col-reverse gap-1 border-t border-border bg-bg pt-2 pb-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>
          Abbrechen
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Wird gesendet …" : "Termin annehmen"}
          {!pending && <Icon name="arrowRight" size={20} />}
        </Button>
      </div>
    </form>
  );
}
