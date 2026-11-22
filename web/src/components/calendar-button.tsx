"use client";

import { downloadIcs } from "@/lib/calendar";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function CalendarButton({ variant = "outline" }: { variant?: ButtonVariant }) {
  return (
    <Button variant={variant} onClick={downloadIcs}>
      <Icon name="download" size={20} />
      Termin speichern (.ics)
    </Button>
  );
}
