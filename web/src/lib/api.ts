"use client";

/**
 * Data layer for registrations and topic pitches.
 *
 * The site is a static export, so for now everything is persisted in the
 * visitor's browser. To go live, replace the bodies of `registerAttendee`
 * and `submitTopic` with `fetch()` calls to a backend – the UI only depends
 * on these function signatures.
 */

import { TOPIC_TAGS, LEVELS, type Topic, type TopicTag, type Level } from "@/content/topics";
import { createLocalStore, useStore } from "./store";

export const PERSISTENCE_MODE: "local" | "remote" = "local";

// ------------------------------------------------------------------ types
export const ROLES = [
  "Lernende:r",
  "Lehrperson",
  "Studierende:r",
  "Mitarbeitende:r",
  "Gast / Extern",
] as const;
export type Role = (typeof ROLES)[number];

export const DIETS = ["Alles", "Vegetarisch", "Vegan"] as const;
export type Diet = (typeof DIETS)[number];

export interface Registration {
  name: string;
  email: string;
  role: Role;
  organisation: string;
  diet: Diet;
  bringsLaptop: true;
  wantsToPitch: boolean;
  registeredAt: string;
}

export type NewTopic = Pick<
  Topic,
  "title" | "description" | "tags" | "level" | "author" | "lookingForTeam"
>;

// ------------------------------------------------------------------ guards
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

const isRegistration = (v: unknown): v is Registration | null =>
  v === null ||
  (isObject(v) &&
    typeof v.name === "string" &&
    typeof v.email === "string" &&
    ROLES.includes(v.role as Role));

const isTopic = (v: unknown): v is Topic =>
  isObject(v) &&
  typeof v.id === "string" &&
  typeof v.title === "string" &&
  (v.category === "iet" || v.category === "own") &&
  Array.isArray(v.tags) &&
  v.tags.every((t) => TOPIC_TAGS.includes(t as TopicTag)) &&
  LEVELS.includes(v.level as Level);

const isTopicList = (v: unknown): v is Topic[] => Array.isArray(v) && v.every(isTopic);
const isStringList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((s) => typeof s === "string");

// ------------------------------------------------------------------ stores
const registrationStore = createLocalStore<Registration | null>(
  "hn:registration:v1",
  null,
  isRegistration,
);
const topicStore = createLocalStore<Topic[]>("hn:topics:v1", [], isTopicList);
const voteStore = createLocalStore<string[]>("hn:votes:v1", [], isStringList);

export const useRegistration = () => useStore(registrationStore);
export const useOwnTopics = () => useStore(topicStore);
export const useVotes = () => useStore(voteStore);

// ------------------------------------------------------------------ commands
export async function registerAttendee(
  data: Omit<Registration, "registeredAt">,
): Promise<Registration> {
  const registration = { ...data, registeredAt: new Date().toISOString() };
  registrationStore.set(registration);
  return registration;
}

export async function cancelRegistration(): Promise<void> {
  registrationStore.set(null);
}

export async function submitTopic(data: NewTopic): Promise<Topic> {
  const topic: Topic = {
    ...data,
    id: `own-${crypto.randomUUID()}`,
    category: "own",
    interest: 0,
    createdAt: new Date().toISOString(),
  };
  topicStore.update((prev) => [topic, ...prev]);
  voteStore.update((prev) => [...prev, topic.id]); // you're interested in your own pitch
  return topic;
}

export function toggleVote(topicId: string) {
  voteStore.update((prev) =>
    prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId],
  );
}
