import { event } from "@/content/event";

const toIcsDate = (iso: string) =>
  new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

const escapeText = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** RFC 5545 §3.1: lines longer than 75 octets must be folded. */
const fold = (line: string) => {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  for (const char of line) {
    const limit = parts.length === 0 ? 75 : 74;
    if (new TextEncoder().encode(current + char).length > limit) {
      parts.push(current);
      current = char;
    } else current += char;
  }
  parts.push(current);
  return parts.join("\r\n ");
};

export function buildIcs(now = new Date()): string {
  const { venue } = event;
  const location = `${venue.name}, ${venue.room}, ${venue.street}, ${venue.zip} ${venue.city}`;
  const description = [
    `${event.name} – ${event.edition}`,
    event.subheadline,
    "",
    `Bitte mitbringen: ${event.bringAlong}`,
    event.programNote,
  ].join("\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HackingNight@School//Event 2026//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:hackingnight-at-school-2026-12-11@gibb.ch",
    `DTSTAMP:${toIcsDate(now.toISOString())}`,
    `DTSTART:${toIcsDate(event.date.startIso)}`,
    `DTEND:${toIcsDate(event.date.endIso)}`,
    `SUMMARY:${escapeText(event.name)}`,
    `LOCATION:${escapeText(location)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${event.postal.webUrl}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(fold)
    .join("\r\n");
}

export function downloadIcs() {
  const blob = new Blob([buildIcs()], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hackingnight-at-school-2026.ics";
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
