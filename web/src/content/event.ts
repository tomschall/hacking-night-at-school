/**
 * Single source of truth for all event facts.
 * Quelle: Einladung des OK HackingNight@School (gibb Berufsfachschule Bern).
 */

export const event = {
  name: "HackingNight@School",
  edition: "3. Ausgabe",
  cobranding: "gibb × WKS Bern",
  badge: "3. Ausgabe · Neu an der gibb",
  headline: "HackingNight@School – Tüfteln, Coden & Austauschen.",
  subheadline:
    "Der offene Treffpunkt für alle Technik- und IT-Begeisterten im schulischen Umfeld. Nach zwei erfolgreichen Ausgaben an der WKS KV Bildung findet der Abend erstmals an der gibb statt.",
  claim: "mehr wissen. mehr können. mehr sein.",

  date: {
    label: "Freitag, 11. Dezember 2026",
    short: "Fr, 11.12.2026",
    time: "Ab 18:00 Uhr – Open End",
    /** ISO timestamps (Europe/Zurich = UTC+1 im Dezember) */
    startIso: "2026-12-11T18:00:00+01:00",
    /** "Open End" – für Kalender auf Mitternacht gesetzt */
    endIso: "2026-12-12T00:00:00+01:00",
  },

  venue: {
    name: "gibb Berufsfachschule Bern",
    room: "Campus BMS – Aula",
    street: "Lorrainestrasse 5",
    zip: "3013",
    city: "Bern",
    mapsUrl: "https://www.openstreetmap.org/search?query=Lorrainestrasse%205%2C%203013%20Bern",
  },

  postal: {
    name: "gibb Berufsfachschule Bern",
    lines: ["Lorrainestrasse 5b", "Postfach", "3000 Bern 22"],
    web: "www.gibb.ch",
    webUrl: "https://www.gibb.ch",
  },

  organizers: [
    { name: "Ricardo Ribeiro", role: "Leiter Informatik" },
    { name: "Joel Lehmann", role: "Co-Stv. Leiter Informatik" },
    { name: "Regula Sidler", role: "Stv. Abteilungsleiterin IET" },
    { name: "Ralph Maurer", role: "Stv. Abteilungsleiter IET Höhere Berufsbildung" },
  ],

  bringAlong: "Euren eigenen Laptop und Themen, die euch beschäftigen.",
  programNote: "Das detaillierte Programm folgt zu gegebener Zeit.",
} as const;

export const nav = [
  { href: "#event", label: "Über den Event" },
  { href: "#ablauf", label: "Ablauf & Features" },
  { href: "#themen", label: "Themen-Pitch" },
  { href: "#ok", label: "OK & Ort" },
] as const;

export const flow = [
  {
    step: "01",
    title: "Themen sammeln",
    text: "Zum Einstieg tragen wir gemeinsam Themen zusammen – vorbereitete Use Cases und eure eigenen Ideen.",
  },
  {
    step: "02",
    title: "Gruppen bilden",
    text: "Aus den Themen formieren sich Gruppen. Wer zu einer Idee passt, schliesst sich an.",
  },
  {
    step: "03",
    title: "Tüfteln & ausprobieren",
    text: "Den Abend über wird getüftelt, ausprobiert und an Lösungen weiterentwickelt – Open End.",
  },
  {
    step: "04",
    title: "Breakout-Sessions",
    text: "Zwischendurch sorgen kurze Breakout-Sessions für Abwechslung und neue Impulse.",
  },
] as const;

export const features = [
  {
    icon: "monitor",
    title: "Arbeitsplätze mit Monitoren",
    text: "Andocken, zweiter Bildschirm, los geht’s – genug Platz für konzentriertes Arbeiten im Team.",
  },
  {
    icon: "chip",
    title: "Gadgets und Tools zum Ausprobieren",
    text: "Hardware, Sensoren und Werkzeuge, die ihr sonst nicht einfach so in die Finger bekommt.",
  },
  {
    icon: "food",
    title: "Food & Drinks",
    text: "Für Energie bis spät in die Nacht ist gesorgt – Verpflegung und Getränke vor Ort.",
  },
  {
    icon: "people",
    title: "Austausch mit Gleichgesinnten",
    text: "Lernende, Lehrpersonen und Fachleute – Wissen teilen über Schul- und Berufsgrenzen hinweg.",
  },
] as const;

export type FeatureIcon = (typeof features)[number]["icon"];
