import { useMemo, useSyncExternalStore } from "react";

const storageKey = "yourtour-saved-plans";
const legacyKey = "yourtour-saved-plan";
const changeEvent = "yourtour-plans-changed";

export type PlanInputs = {
  originIso: string;
  city: string;
  startDate: string;
  days: number;
  adults: number;
  children: number;
  style: string;
  currency: string;
  checkedItems: string[];
  itinerary?: string[];
  title?: string;
  transportOverride?: string;
  nightlyOverride?: string;
};

export type PlanDetails = PlanInputs & {
  dayDestinations?: string[];
  destinationId: string;
  destination: string;
  country: string;
  estimatedTotal: number;
};

export type SavedPlan = PlanDetails & { id: string; savedAt: string };

export function localDate() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function planError({ days, adults, children, startDate, transportOverride, nightlyOverride }: PlanInputs) {
  for (const price of [transportOverride, nightlyOverride]) {
    if (price && (!Number.isFinite(Number(price)) || Number(price) < 0 || Number(price) > 1e12)) return "Enter a non-negative fare and nightly price up to ₦1 trillion.";
  }
  if (!Number.isInteger(days) || days < 1 || days > 30) return "Enter 1 to 30 whole days.";
  if (!Number.isInteger(adults) || adults < 1 || adults > 10) return "Enter 1 to 10 adults, using whole numbers.";
  if (!Number.isInteger(children) || children < 0 || children > 8) return "Enter 0 to 8 children, using whole numbers.";
  if (startDate) {
    const date = new Date(startDate + "T00:00:00Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== startDate || startDate < localDate()) {
      return "Choose today or a future travel date.";
    }
  }
  return "";
}

// Keep earlier trips readable so their dates and counts can be corrected.
function decodePlan(value: unknown, fallbackId?: string): SavedPlan | null {
  if (typeof value !== "object" || value === null) return null;
  const plan = value as Record<string, unknown>;
  const id = typeof plan.id === "string" && plan.id ? plan.id : fallbackId;
  const { destinationId, destination, country, originIso, city, startDate, days, adults, children, style, currency, estimatedTotal, savedAt } = plan;
  if (!id || typeof destinationId !== "string" || typeof destination !== "string" || typeof country !== "string" ||
      typeof originIso !== "string" || typeof city !== "string" || typeof startDate !== "string" ||
      typeof days !== "number" || !Number.isFinite(days) || days < 1 ||
      typeof adults !== "number" || !Number.isFinite(adults) || adults < 1 ||
      typeof children !== "number" || !Number.isFinite(children) || children < 0 ||
      typeof style !== "string" || typeof currency !== "string" ||
      typeof estimatedTotal !== "number" || !Number.isFinite(estimatedTotal) || typeof savedAt !== "string") return null;

  const checkedItems = Array.isArray(plan.checkedItems) ? plan.checkedItems.filter((item): item is string => typeof item === "string") : [];
  const itinerary = Array.isArray(plan.itinerary) && plan.itinerary.every(day => typeof day === "string")
    ? plan.itinerary as string[] : undefined;
  const title = typeof plan.title === "string" ? plan.title : "";
  const transportOverride = typeof plan.transportOverride === "string" ? plan.transportOverride : "";
  const nightlyOverride = typeof plan.nightlyOverride === "string" ? plan.nightlyOverride : "";
  const dayDestinations = Array.isArray(plan.dayDestinations) && plan.dayDestinations.length === days &&
    plan.dayDestinations[0] === destinationId && plan.dayDestinations.every(item => typeof item === "string")
    ? plan.dayDestinations as string[] : undefined;
  return { dayDestinations, itinerary, title, transportOverride, nightlyOverride, id, destinationId, destination, country, originIso, city, startDate, days, adults, children, style, currency, checkedItems, estimatedTotal, savedAt };
}

function decodePlans(current: string | null, legacy: string | null) {
  const rows: unknown = current !== null ? JSON.parse(current) : legacy === null ? [] : [JSON.parse(legacy)];
  if (!Array.isArray(rows)) throw new Error("Invalid saved plans");
  const plans: SavedPlan[] = [];
  const originals = new Map<string, Record<string, unknown>>();
  const unreadable: unknown[] = [];
  const duplicateIds = new Set<string>();
  for (const row of rows) {
    const plan = decodePlan(row, current === null ? "legacy" : undefined);
    if (!plan || originals.has(plan.id)) {
      if (plan && !duplicateIds.has(plan.id)) {
        duplicateIds.add(plan.id);
        unreadable.push(originals.get(plan.id));
      }
      unreadable.push(row);
      continue;
    }
    originals.set(plan.id, row);
    plans.push(plan);
  }
  return { plans: plans.filter(plan => !duplicateIds.has(plan.id)), originals, unreadable };
}

function storageSnapshot() {
  try {
    return JSON.stringify([localStorage.getItem(storageKey), localStorage.getItem(legacyKey)]);
  } catch {
    return "";
  }
}

const emptySnapshot = () => "[null,null]";

function plansFromSnapshot(snapshot: string) {
  try {
    const [current, legacy] = JSON.parse(snapshot) as [string | null, string | null];
    const { plans, unreadable } = decodePlans(current, legacy);
    return { plans, storageError: false, partial: unreadable.length > 0 };
  } catch {
    return { plans: [], storageError: true, partial: false };
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

export function useSavedPlans() {
  const snapshot = useSyncExternalStore(subscribe, storageSnapshot, emptySnapshot);
  return useMemo(() => plansFromSnapshot(snapshot), [snapshot]);
}

export function findSavedPlan(id: string) {
  return plansFromSnapshot(storageSnapshot()).plans.find((plan) => plan.id === id);
}

async function updatePlans<T>(update: (plans: SavedPlan[]) => { next: SavedPlan[]; result: T }): Promise<T> {
  const write = () => {
    const current = localStorage.getItem(storageKey);
    const { plans, originals, unreadable } = decodePlans(current, localStorage.getItem(legacyKey));
    const { next, result } = update(plans);
    // Preserve unrecognized records and fields written by other app versions.
    const unchanged = new Set(plans);
    const rows = next.map(plan => {
      const raw = originals.get(plan.id);
      if (current !== null && unchanged.has(plan)) return raw;
      return { ...raw, ...plan };
    });
    localStorage.setItem(storageKey, JSON.stringify([...rows, ...unreadable]));
    window.dispatchEvent(new Event(changeEvent));
    return result;
  };

  return navigator.locks ? navigator.locks.request(storageKey, write) : write();
}

export class TripConflict extends Error {}

function checkVersion(plans: SavedPlan[], expected: SavedPlan) {
  const current = plans.find(plan => plan.id === expected.id);
  if (!current) throw new TripConflict("This trip was deleted in another tab. Return to My Plan to see your trips.");
  if (current.savedAt !== expected.savedAt) {
    throw new TripConflict("This trip changed in another tab. Reopen it from My Plan to review the latest version.");
  }
}

export function saveVisitPlan(details: PlanDetails, original?: SavedPlan): Promise<SavedPlan> {
  return updatePlans((plans) => {
    const issue = planError(details);
    if (issue) throw new Error(issue);
    if (original) checkVersion(plans, original);
    const now = new Date().toISOString();
    const savedAt = now === original?.savedAt ? new Date(Date.parse(now) + 1).toISOString() : now;
    const plan = { ...details, id: original?.id ?? crypto.randomUUID(), savedAt };
    return { next: [plan, ...plans.filter((item) => item.id !== plan.id)], result: plan };
  });
}

export function deleteVisitPlan(original: SavedPlan): Promise<void> {
  return updatePlans((plans) => {
    checkVersion(plans, original);
    return { next: plans.filter(plan => plan.id !== original.id), result: undefined };
  });
}
