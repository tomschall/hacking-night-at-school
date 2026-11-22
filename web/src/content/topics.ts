export type TopicCategory = "iet" | "own";

export const TOPIC_TAGS = [
  "Hardware",
  "IoT",
  "Energie",
  "Security",
  "Software",
  "KI & Daten",
  "Netzwerk",
  "Web",
] as const;

export type TopicTag = (typeof TOPIC_TAGS)[number];

export const LEVELS = ["Einsteiger:innen", "Fortgeschrittene", "Alle"] as const;
export type Level = (typeof LEVELS)[number];

export interface Topic {
  id: string;
  category: TopicCategory;
  title: string;
  description: string;
  tags: TopicTag[];
  level: Level;
  author: string;
  /** Baseline interest count (seed); user votes are added on top locally. */
  interest: number;
  lookingForTeam: boolean;
  createdAt: string;
  /** Seed topics are illustrative until the official program is published. */
  example?: boolean;
}

export const CATEGORY_LABEL: Record<TopicCategory, string> = {
  iet: "IET Use Case",
  own: "Eigene Idee",
};

/**
 * Beispielthemen für die Pitch-Wall. Die echten IET Use Cases werden vom OK
 * gemeinsam mit der Abteilung Informations- und Energietechnik vorbereitet
 * und ersetzen diese Einträge, sobald das Programm feststeht.
 */
export const seedTopics: Topic[] = [
  {
    id: "seed-iet-1",
    category: "iet",
    title: "Energiefluss sichtbar machen",
    description:
      "Messdaten aus einer PV-Anlage oder einem Smart Meter auslesen und als Live-Dashboard aufbereiten.",
    tags: ["Energie", "KI & Daten", "Web"],
    level: "Alle",
    author: "Abteilung IET",
    interest: 12,
    lookingForTeam: true,
    createdAt: "2026-11-01T00:00:00Z",
    example: true,
  },
  {
    id: "seed-iet-2",
    category: "iet",
    title: "IoT-Sensorik im Schulzimmer",
    description:
      "CO₂-, Temperatur- und Lärmsensoren mit Mikrocontrollern vernetzen und daraus nützliche Hinweise ableiten.",
    tags: ["Hardware", "IoT"],
    level: "Einsteiger:innen",
    author: "Abteilung IET",
    interest: 9,
    lookingForTeam: true,
    createdAt: "2026-11-01T00:00:00Z",
    example: true,
  },
  {
    id: "seed-iet-3",
    category: "iet",
    title: "Smart Building unter der Lupe",
    description:
      "Wie sicher ist Gebäudeautomation? Protokolle verstehen, Schwachstellen in einer Laborumgebung finden.",
    tags: ["Security", "Netzwerk", "IoT"],
    level: "Fortgeschrittene",
    author: "Abteilung IET",
    interest: 15,
    lookingForTeam: false,
    createdAt: "2026-11-01T00:00:00Z",
    example: true,
  },
  {
    id: "seed-own-1",
    category: "own",
    title: "Lokales LLM für den Schulalltag",
    description:
      "Ein Sprachmodell lokal betreiben und einen kleinen Assistenten für Stundenplan & Unterlagen bauen.",
    tags: ["KI & Daten", "Software"],
    level: "Fortgeschrittene",
    author: "Community",
    interest: 11,
    lookingForTeam: true,
    createdAt: "2026-11-05T00:00:00Z",
    example: true,
  },
  {
    id: "seed-own-2",
    category: "own",
    title: "Capture the Flag für Einsteiger:innen",
    description:
      "Gemeinsam kleine Security-Challenges lösen – ideal, um erste Hacking-Skills spielerisch zu lernen.",
    tags: ["Security"],
    level: "Einsteiger:innen",
    author: "Community",
    interest: 8,
    lookingForTeam: false,
    createdAt: "2026-11-06T00:00:00Z",
    example: true,
  },
];
