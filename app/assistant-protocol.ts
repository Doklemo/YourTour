import type { PlanDetails } from "./saved-plans";

export const assistantStreamType = "application/x-ndjson";

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type Shortlist = {
  trip: TripContext;
  picks: { id: string; total: number; reason: string }[];
};
export type TripContext = {
  dayDestinations?: string[];
  originIso?: string;
  city?: string;
  startDate?: string;
  days?: number;
  adults?: number;
  children?: number;
  style?: string;
  currency?: string;
  estimatedTotal?: string;
  transportMode?: string;
  travelDistanceKm?: number;
};

export type AssistantEvent =
  | { type: "delta"; text: string }
  | { type: "done"; mode: "ai" | "curated"; plan?: PlanDetails; shortlist?: Shortlist }
  | { type: "error"; message: string };

export async function* responseLines(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      pending += decoder.decode(value, { stream: !done });
      const lines = pending.split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) yield line.trimEnd();
      if (done) {
        if (pending) yield pending.trimEnd();
        break;
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
