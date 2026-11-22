"use client";

import { useState } from "react";
import { event } from "@/content/event";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

/** "Ihr dürft die Einladung gerne an weitere Interessierte weiterleiten." */
export function ShareButton({ variant = "outline" }: { variant?: ButtonVariant }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    const text = `${event.name} – ${event.date.label}, ${event.date.time}, ${event.venue.name}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: event.name, text, url });
        return;
      } catch {
        /* cancelled → fall through to clipboard */
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Link kopieren:", url);
    }
  };

  return (
    <Button variant={variant} onClick={share}>
      <Icon name={copied ? "check" : "share"} size={20} />
      <span aria-live="polite">{copied ? "Link kopiert" : "Einladung weiterleiten"}</span>
    </Button>
  );
}
