import type { Destination } from "./data";

export function dayLabel(index: number, start: string) {
  const date = new Date(start + "T12:00:00Z");
  if (!start || !Number.isFinite(date.getTime())) return `Day ${index + 1}`;
  date.setUTCDate(date.getUTCDate() + index);
  const short = date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  return `Day ${index + 1} · ${short}`;
}

export function itineraryFor(place: Destination, days: number, edits: string[] = []) {
  if (!Number.isInteger(days) || days < 1 || days > 30) return [];
  const schedule = Array.from({ length: days }, () => [] as string[]);
  schedule[0].push("Arrive in " + place.name);
  const start = days > 2 ? 1 : 0;
  const slots = Math.max(1, days - 2 * start);
  place.activities.forEach((activity, index) => {
    schedule[start + Math.floor(index * slots / place.activities.length)].push(activity);
  });
  schedule[days - 1].push("Return journey");
  return schedule.map((items, i) => edits[i] ?? (items.join("\n") || "Free time in " + place.name));
}
