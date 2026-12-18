import { getCountry, getDestination } from "./data";
import continents from "./origin-continents.json";
import { tripBudget } from "./trip-budget";

// Each stop owns its arrival day and all nights before the next transfer.
export function routeBudget(ids: string[], origin: Parameters<typeof tripBudget>[2], inputs: Parameters<typeof tripBudget>[3]) {
  const costs = { stay: 0, food: 0, local: 0, experiences: 0, seasonalNights: 0, weekendNights: 0, dateAdjustment: 0 };
  let previous: ReturnType<typeof tripBudget>["destinationCoordinate"] | undefined;
  let departure = origin;
  let fares = 0;
  for (let i = 0; i < ids.length;) {
    const place = getDestination(ids[i]);
    const country = place && getCountry(place.countryId);
    if (!place || !country) return undefined;
    let end = i + 1;
    while (ids[end] === ids[i]) end++;
    const last = end === ids.length;
    const date = new Date(inputs.startDate + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() + i);
    const segment = { ...inputs, days: end - i, transportOverride: "",
      startDate: Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : "" };
    const cost = tripBudget(place, country, departure, segment, { previous, nights: end - i - Number(last) });
    for (const key of Object.keys(costs) as (keyof typeof costs)[]) costs[key] += cost[key];
    // Approximate each one-way leg with half the corresponding return allowance.
    fares += cost.transport / 2;
    if (last) fares += tripBudget(place, country, origin, segment).transport / 2;
    previous = cost.destinationCoordinate;
    departure = { isoA2: country.isoA2, continent: Object.entries(continents).find(([, codes]) => codes.includes(country.isoA2))?.[0] ?? "" };
    i = end;
  }
  const transport = inputs.transportOverride ? Number(inputs.transportOverride) : Math.round(fares);
  const subtotal = transport + costs.stay + costs.food + costs.local + costs.experiences;
  const buffer = Math.round(subtotal * 0.1);
  return { ...costs, transport, buffer, total: subtotal + buffer, travelDistanceKm: 0,
    transportMode: inputs.transportOverride ? "Your group fare" : "Estimated outbound, transfers and return" };
}
