import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../app/catalogue.json" with { type: "json" };
import { tripBudget } from "../app/trip-budget.ts";

const nigeria = { isoA2: "NG", continent: "Africa" };
function estimate(id, changes = {}, origin = nigeria) {
  const country = catalogue.find(c => c.destinations.some(place => place.id === id));
  return tripBudget(country.destinations.find(place => place.id === id), country, origin, {
    days: 3, adults: 2, children: 0, city: "Lagos", style: "Comfort", ...changes,
  });
}

test("counts nights by local calendar date, including overlapping weekends and season boundaries", () => {
  // Friday March 31 and Saturday April 1. Only the second is in Paris's April–June window.
  const options = { startDate: "2028-03-31" };
  const paris = estimate("paris", options);
  assert.equal(paris.seasonalNights, 1);
  assert.equal(paris.weekendNights, 2);
  assert.equal(paris.dateAdjustment, 24750);
  assert.equal(paris.stay, 272250);
  assert.equal(estimate("kyoto", options).seasonalNights, 2);
  assert.equal(estimate("lekki", { startDate: "2028-12-31" }).seasonalNights, 2);
  assert.equal(estimate("paris").dateAdjustment, 0);
  assert.equal(estimate("paris", { ...options, days: 1 }).stay, 0);
});

test("custom prices apply once per group or per room-night, with children and buffer", () => {
  const trip = estimate("lekki", { startDate: "2028-12-31", children: 1, transportOverride: "50000", nightlyOverride: "20000" });
  assert.equal(trip.dateAdjustment, 0);
  assert.equal(trip.transport, 50000);
  assert.equal(trip.stay, 80000);
  assert.equal(trip.food, 83952);
  assert.equal(trip.local, 49608);
  assert.equal(trip.experiences, 76320);
  assert.equal(trip.buffer, 33988);
  assert.equal(trip.total, 373868);
  assert.equal(estimate("lekki", { nightlyOverride: "0" }).stay, 0);
});

test("route, travel style and party size affect the appropriate costs", () => {
  const local = estimate("lekki");
  assert.ok(estimate("lekki", { city: "Kano" }).transport > local.transport);
  assert.ok(estimate("lekki", { city: "London" }, { isoA2: "GB", continent: "Europe" }).transport > local.transport);
  assert.equal(estimate("lekki", { city: "Unlisted" }).transport, 36000);
  assert.ok(estimate("lekki", { style: "Premium" }).stay > local.stay);
  assert.equal(estimate("lekki", { adults: 3 }).stay, 2 * local.stay);
});

test("whole-naira line items reconcile across the catalogue", () => {
  for (const country of catalogue) for (const place of country.destinations) {
    const b = estimate(place.id, { children: 1, style: "Essential", startDate: "2028-02-29" });
    const subtotal = b.transport + b.stay + b.food + b.local + b.experiences;
    assert.ok(Number.isSafeInteger(b.total) && b.total > 0, place.id);
    assert.equal(b.total, subtotal + Math.round(subtotal / 10), place.id);
  }
});
