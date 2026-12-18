import type { ChatTurn, TripContext } from "../../assistant-protocol";
import type { Country, Destination } from "../../data";
import { itineraryFor } from "../../itinerary";
import { getCountry } from "../../data";
import { routeBudget } from "../../route-budget";
import continents from "../../origin-continents.json";
import type { PlanDetails } from "../../saved-plans";
import { majorCities, tripBudget } from "../../trip-budget";

const styles = ["Essential", "Comfort", "Premium"];
const countryCodes = new Set(Object.values(continents).flat());
export const departures = [
  // Common departure hubs outside the destination catalogue.
  ...Object.entries({ London: "GB", Manchester: "GB", Accra: "GH", "New York": "US", Houston: "US", Atlanta: "US", Toronto: "CA", Berlin: "DE", Amsterdam: "NL" })
    .map(([city, originIso]) => ({ city, originIso })),
  ...Object.entries(majorCities).flatMap(([originIso, cities]) => cities.map(({ name }) => ({ city: name, originIso }))),
].sort((a, b) => b.city.length - a.city.length);
function count(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : fallback;
}

export async function generateItinerary(
  place: Destination, country: Country, trip: TripContext, history: ChatTurn[], message: string,
  key: string | undefined, model: string, signal: AbortSignal,
  route: Destination[] = [],
) {
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const numberBefore = (noun: string) => {
    const token = message.toLowerCase().match(new RegExp("\\b(\\d+|" + words.join("|") + ")[ -](?:" + noun + ")\\b"))?.[1];
    return token && words.includes(token) ? words.indexOf(token) : Number(token);
  };
  const explicitDays = numberBefore("days?");
  const from = message.match(/\bfrom\s+(.+)/i)?.[1].toLowerCase();
  const departure = from ? departures.find(({ city }) =>
    from.startsWith(city.toLowerCase()) && !/\p{L}/u.test(from.charAt(city.length))) : undefined;
  const explicitAdults = /\b(solo|alone)\b/i.test(message) ? 1 : numberBefore("adults?");
  const explicitChildren = numberBefore("children|child|kids?");
  const explicitStyle = /\b(low[ -]budget|budget[ -]friendly|cheap|essential|on a budget|affordable)\b/i.test(message) ? "Essential"
    : /\b(luxury|premium)\b/i.test(message) ? "Premium"
    : /\b(comfort|mid[ -]range)\b/i.test(message) ? "Comfort" : undefined;
  const multi = route.length > 1;
  const names = multi ? route.map(p => p.name).join(" → ") : place.name;
  const durations = Array.from(message.toLowerCase().matchAll(new RegExp("\\b(\\d+|" + words.join("|") + ")[ -]days?\\b", "g")),
    ([, token]) => words.includes(token) ? words.indexOf(token) : Number(token));
  if (multi && durations.length === route.length + 1 && durations.slice(1).reduce((sum, n) => sum + n, 0) === durations[0]) durations.shift();
  const previous = trip.dayDestinations;
  const sameRoute = previous && [...new Set(previous)].join("/") === route.map(p => p.id).join("/");
  const split = multi && durations.length === route.length ? durations :
    multi && !durations.length && sameRoute ? route.map(p => previous.filter(id => id === p.id).length) : undefined;
  const requested = split ? split.reduce((sum, n) => sum + n, 0)
    : explicitDays * (multi && /\bdays? (?:each|per (?:city|stop|destination)|in each)\b/i.test(message) ? route.length : 1);
  const days = multi ? (Number.isFinite(requested) ? requested :
    count(trip.days, route.length, 30, Math.min(30, route.length * 2))) : count(explicitDays, 1, 30, count(trip.days, 1, 30, 3));
  if (multi && (days < route.length || days > 30 || split?.includes(0))) {
    return { mode: "curated" as const, answer: `For ${names}, allow at least one day per stop and up to 30 days in total. How many days would you like, or which stops should we drop?` };
  }
  const schedule = route.flatMap((stop, i) => Array<Destination>(split?.[i] ??
    Math.floor(days / route.length) + Number(i < days % route.length)).fill(stop));
  const defaults = {
    days, city: trip.city || "Lagos", originIso: trip.originIso && countryCodes.has(trip.originIso) ? trip.originIso : "NG",
    startDate: trip.startDate || "",
    adults: count(explicitAdults, 1, 10, count(trip.adults, 1, 10, 2)),
    children: count(explicitChildren, 0, 8, count(trip.children, 0, 8, 0)),
    style: explicitStyle ?? (trip.style && styles.includes(trip.style) ? trip.style : "Comfort"),
    ...departure,
  };
  let draft: Record<string, unknown> = {};
  if (key) {
    const prompt = `Create a personalized itinerary for ${multi ? names : place.name + ", " + country.name}. Today is ${new Date().toISOString().slice(0,10)}.
Return only JSON matching ${JSON.stringify({...defaults, itinerary:["one short paragraph per day"]})}.
Use these defaults unless the traveller or conversation specifies otherwise. Keep previous choices on revisions. Use ISO country code for departure, YYYY-MM-DD or empty for an unspecified date. Count solo as one adult. Style: Essential, Comfort or Premium.
city and originIso describe ONLY the starting point, never the destination. For example "from London" means city London and originIso GB. Keep the supplied city and originIso unless the traveller specifies another departure.
Provide 1–30 days, exactly one string per day, no headings or markdown. Include concrete morning and afternoon suggestions in under 40 words each day. Adapt to interests, pace, group, accessibility and budget. Use these activities: ${multi ? route.map(p => p.name + ": " + p.activities.join(", ")).join("; ") : place.activities.join(", ")}. Vary days, include breaks and leave time for arrival and departure. Do not claim free admission or give prices, opening times, bookings or safety advice. Use only supplied landmark names.
${multi ? "Follow this exact day order, one entry per day. Allow time for transfers when changing destinations and return home only on the last day. " + schedule.map((p,i) => (i+1) + ". " + p.name).join(", ") : ""}`;
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST", signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
        headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify({ model, response_format: { type: "json_object" }, max_completion_tokens: 3500,
          ...(model.startsWith("openai/gpt-oss-") && { reasoning_effort: "low", include_reasoning: false }),
          messages: [{ role: "system", content: prompt }, ...history, { role: "user", content: message }],
        }),
      });
      if (response.ok) {
        const choice = (await response.json()).choices?.[0];
        if (choice?.finish_reason === "stop") draft = JSON.parse(choice.message.content) ?? {};
      }
    } catch {
      if (signal.aborted) throw signal.reason;
    }
  }
  const entries = draft.itinerary;
  const fromCard = message.startsWith("Create a personalized itinerary for ") && !!trip.days;
  const length = fromCard || multi ? days : count(explicitDays, 1, 30, count(draft.days, 1, 30, days));
  const generated = Array.isArray(entries) && entries.length === length &&
    entries.every(line => typeof line === "string" && line.trim() && line.length <= 1500);
  const itinerary: string[] = generated ? entries.map(line => line.trim()) : multi ? schedule.map((p,i) => [
    schedule[i-1] !== p ? (i ? "Transfer to " : "Arrive in ") + p.name : "",
    p.activities[(i - schedule.indexOf(p)) % p.activities.length] || "Explore " + p.name,
    i === days - 1 ? "Return journey" : "",
  ].filter(Boolean).join(". ")) : itineraryFor(place, days);
  if (!generated || fromCard) draft = {};
  const originIso = departure?.originIso ?? (typeof draft.originIso === "string" && countryCodes.has(draft.originIso) ? draft.originIso : defaults.originIso);
  const cityName = typeof draft.city === "string" && draft.city.trim() ? draft.city.trim().slice(0, 90) : defaults.city;
  const city = majorCities[originIso]?.find(c => c.name.toLowerCase() === cityName.toLowerCase())?.name ?? cityName;
  const continent = Object.entries(continents).find(([,codes]) => codes.includes(originIso))?.[0] ?? "";
  const date = typeof draft.startDate === "string" ? draft.startDate : defaults.startDate;
  const inputs = {
    city: departure?.city ?? city, originIso, days: itinerary.length, itinerary,
    startDate: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
    adults: count(explicitAdults, 1, 10, count(draft.adults, 1, 10, defaults.adults)),
    children: count(explicitChildren, 0, 8, count(draft.children, 0, 8, defaults.children)),
    style: explicitStyle ?? (typeof draft.style === "string" && styles.includes(draft.style) ? draft.style : defaults.style),
  };
  const origin = { isoA2: inputs.originIso, continent };
  const dayDestinations = multi ? schedule.map(p => p.id) : undefined;
  const estimate = (dayDestinations && routeBudget(dayDestinations, origin, inputs)) ?? tripBudget(place, country, origin, inputs);
  const plan: PlanDetails = {
    ...inputs, dayDestinations, destinationId: place.id, destination: names,
    country: multi ? [...new Set(route.map(p => getCountry(p.countryId)?.name))].join(", ") : country.name,
    currency: trip.currency || "NGN", checkedItems: [], estimatedTotal: Math.round(estimate.total),
  };
  const answer = [`**${names} · ${inputs.days} ${inputs.days === 1 ? "day" : "days"}**`,
    ...itinerary.map((entry, i) => `**Day ${i + 1}**${multi ? " · " + schedule[i].name : ""}\n${entry}`)].join("\n\n");
  return { plan, answer, mode: generated ? "ai" as const : "curated" as const };
}
