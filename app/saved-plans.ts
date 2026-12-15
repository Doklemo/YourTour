import { useSyncExternalStore } from "react";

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
};

type PlanDetails = PlanInputs & {
  destinationId: string;
  destination: string;
  country: string;
  estimatedTotal: number;
};

export type SavedPlan = PlanDetails & { id: string; savedAt: string };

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
  return { id, destinationId, destination, country, originIso, city, startDate, days, adults, children, style, currency, checkedItems, estimatedTotal, savedAt };
}

function decodePlans(current: string | null, legacy: string | null): SavedPlan[] {
  if (current !== null) {
    const value: unknown = JSON.parse(current);
    if (!Array.isArray(value)) throw new Error("Invalid saved plans");
    return value.flatMap((item) => decodePlan(item) ?? []);
  }
  if (legacy === null) return [];
  const plan = decodePlan(JSON.parse(legacy), "legacy");
  return plan ? [plan] : [];
}

function storageSnapshot() {
  try {
    return JSON.stringify([localStorage.getItem(storageKey), localStorage.getItem(legacyKey)]);
  } catch {
    return emptySnapshot();
  }
}

const emptySnapshot = () => "[null,null]";

function plansFromSnapshot(snapshot: string) {
  try {
    const [current, legacy] = JSON.parse(snapshot) as [string | null, string | null];
    return decodePlans(current, legacy);
  } catch {
    return [];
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
  return plansFromSnapshot(snapshot);
}

export function findSavedPlan(id: string) {
  return plansFromSnapshot(storageSnapshot()).find((plan) => plan.id === id);
}

async function updatePlans<T>(update: (plans: SavedPlan[]) => { next: SavedPlan[]; result: T }): Promise<T> {
  const write = () => {
    const plans = decodePlans(localStorage.getItem(storageKey), localStorage.getItem(legacyKey));
    const { next, result } = update(plans);
    localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new Event(changeEvent));
    return result;
  };

  return navigator.locks ? navigator.locks.request(storageKey, write) : write();
}

export function saveVisitPlan(details: PlanDetails, id?: string): Promise<SavedPlan> {
  return updatePlans((plans) => {
    if (id && !plans.some((plan) => plan.id === id)) throw new Error("This trip no longer exists.");
    const plan = { ...details, id: id ?? crypto.randomUUID(), savedAt: new Date().toISOString() };
    return { next: [plan, ...plans.filter((item) => item.id !== plan.id)], result: plan };
  });
}

export function deleteVisitPlan(id: string): Promise<void> {
  return updatePlans((plans) => ({ next: plans.filter((plan) => plan.id !== id), result: undefined }));
}
