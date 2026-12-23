import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../app/catalogue.json" with { type: "json" };
import { conversationIntent } from "../app/api/location-assistant/conversation.ts";

const places = catalogue.flatMap(country => country.destinations);
const user = content => ({ role: "user", content });
const assistant = content => ({ role: "assistant", content });
const kyoto = [
  user("What are two quiet places in Kyoto for a rainy afternoon?"),
  assistant("A tea ceremony or a temple walk."),
];
const shortlist = [
  ...kyoto, user("Recommend 2 new destinations from Lagos"),
  assistant("Trip search · From Lagos\n\n**Obudu** — Waterfalls\n\n**Calabar** — Culture"),
];
function check(message, history, id, intent = "chat") {
  const result = conversationIntent(message, history, places);
  assert.equal(result.destination?.id, id, message);
  assert.equal(result.discovery, intent === "search", message);
  assert.equal(result.itinerary, intent === "plan", message);
}

test("Kyoto follow-ups stay in the existing conversation", () => {
  check("Which of those two would you recommend for someone who likes tea?", kyoto, "kyoto");
  check("Where should I eat there?", kyoto, "kyoto");
  check("Can you suggest other places nearby?", kyoto, "kyoto");
  check("Recommend activities in Kyoto", [], "kyoto");
  check("What about Paris instead?", kyoto, "paris");
  check("Plan a trip to Paris from Kyoto", kyoto, "paris", "plan");
});

test("explicit discovery and filter changes still search", () => {
  check("Recommend three beach destinations", kyoto, undefined, "search");
  check("Where can I go from Paris?", [], undefined, "search");
  check("Under ₦500000", shortlist, undefined, "search");
  check("From Lagos", [user("Recommend a trip"), assistant("Trip search · Which departure city?")], undefined, "search");
});

test("compare a shortlist or select an option without reviving an old topic", () => {
  check("Which of these destinations would you recommend?", shortlist, undefined);
  check("Tell me about the second one", shortlist, "calabar");
  check("Plan three days in the first place", shortlist, "obudu", "plan");
  check("What would you suggest there?", [...shortlist, user("What about Calabar?"), assistant("Try the museum.")], "calabar");
});

test("distinguish a revision from a question about the itinerary", () => {
  const history = [...kyoto, user("Plan a trip"), assistant("**Kyoto · 3 days**\n**Day 1** Tea ceremony")];
  check("Make day two slower", history, "kyoto", "plan");
  check("Tell me more about day one", history, "kyoto");
  check("How much does this itinerary cost?", history, "kyoto");
  check("Which of those would you recommend?", [], undefined);
});

test("compare distinct destinations in order and remember the group", () => {
  const request = "Compare Kyoto, Paris, Kyoto and Vancouver Island for 3 days from Lagos";
  const history = [user(request), assistant("Here are the tradeoffs.")];
  for (const result of [
    conversationIntent(request, [], places),
    conversationIntent("Which of the three is best for hiking?", history, places),
  ]) {
    assert.deepEqual(result.comparisonPlaces.map(p => p.name), ["Kyoto", "Paris", "Vancouver Island"]);
    assert.equal(result.itinerary, false);
    assert.equal(result.discovery, false);
  }
  check("Plan three days in the second one", history, "paris", "plan");
  check("Tell me about Kyoto", history, "kyoto");
  check("Which month is best?", [...history, user("Tell me about Kyoto")], "kyoto");
  check("Plan the second one", [assistant("Consider Paris or Kyoto.")], "kyoto", "plan");
  check("Recommend new destinations", history, undefined, "search");
});

test("compare against an active place and exclude departure cities", () => {
  const selected = places.find(p => p.id === "kyoto");
  const ids = (message, history = [], place) =>
    conversationIntent(message, history, places, place).comparisonPlaces.map(p => p.id);
  assert.deepEqual(ids("Compare it with Paris", [], selected), ["kyoto", "paris"]);
  assert.deepEqual(ids("Compare it with Paris", kyoto), ["kyoto", "paris"]);
  assert.deepEqual(ids("Compare them", shortlist), ["obudu", "calabar"]);
  assert.deepEqual(ids("Add Obudu too", [user("Paris vs Kyoto")]), ["paris", "kyoto", "obudu"]);
  check("Travel from Paris to Kyoto", [], "kyoto");
});

test("multi-stop itineraries keep comparisons and individual choices distinct", () => {
  const history = [user("Compare Kyoto, Paris and Vancouver Island"), assistant("Three options.")];
  for (const request of ["Plan all three in six days", "Create one itinerary for them", "Plan Kyoto, Paris and Vancouver Island"]) {
    const result = conversationIntent(request, history, places);
    assert.equal(result.itinerary, true);
    assert.deepEqual(result.comparisonPlaces.map(p => p.name), ["Kyoto", "Paris", "Vancouver Island"]);
  }
  check("Compare the three for a 5-day trip", history, undefined);
  check("Is six days enough for all three?", history, undefined);
  check("Plan the second one", history, "paris", "plan");
  const saved = [assistant("**Kyoto → Paris · 5 days** **Day 1** · Kyoto Visit temples.")];
  const revised = conversationIntent("Make it more relaxed", saved, places);
  assert.equal(revised.itinerary, true);
  assert.deepEqual(revised.comparisonPlaces.map(p => p.id), ["kyoto", "paris"]);
  check("How much does this itinerary cost?", saved, undefined);
});

test("compare a Paris plan with Rio and keep alternatives separate", () => {
  const history = [user("Plan five days in Paris"), assistant("**Paris · 5 days**\n**Day 1** Louvre")];
  const paris = places.find(p => p.id === "paris");
  for (const request of [
    "Compare it with another trip to Rio",
    "Compare it with a trip to Rio in Brazil",
    "How does my itinerary stack up against 5 days in Rio de Janeiro?",
    "How about comparing this plan with Rio?",
    "Rio vs Paris vs Rio de Janeiro",
  ]) {
    const intent = conversationIntent(request, history, places, paris);
    assert.deepEqual(intent.comparisonPlaces.map(p => p.id).sort(), ["paris", "rio-de-janeiro"]);
    assert.equal(intent.itinerary, false);
    assert.equal(intent.discovery, false);
  }
  const compared = [...history, user("Compare it with Rio"), assistant("Paris and Rio de Janeiro")];
  check("Plan the second one", compared, "rio-de-janeiro", "plan");
  check("What attractions are in Rio?", compared, "rio-de-janeiro");
  check("Fly from Rio to Paris", [], "paris");
  check("Tell me about the historic period", history, "paris");
});

test("every catalogue alias resolves to its destination regardless of case", () => {
  for (const country of catalogue) {
    assert.ok(country.destinations.some(place => place.aliases?.length), country.name);
    for (const place of country.destinations) {
      for (const alias of place.aliases ?? []) {
        check("Tell me about " + alias.toLowerCase(), [], place.id);
      }
    }
  }
});

test("aliases preserve comparison order, follow-ups and departure cities", () => {
  const message = "Compare Jozi vs CPT vs Johannesburg";
  const result = conversationIntent(message, [], places);
  assert.deepEqual(result.comparisonPlaces.map(place => place.id), ["johannesburg-soweto", "cape-town"]);
  check("Plan the second one", [user(message), assistant("Jozi and CPT")], "cape-town", "plan");
  check("Fly from DXB to CDMX", [], "mexico-city");
  check("Tell me about the city of light", [], "paris");
  check("What about captions and hobbies?", kyoto, "kyoto");
});

test("Roma in Mexico City stays local while Roma in Italy resolves to Rome", () => {
  const history = [user("Explore CDMX"), assistant("Try Roma and Condesa.")];
  check("Where should I eat in Roma?", [user("Compare CDMX and Paris"), assistant("CDMX and Paris")], "mexico-city");
  check("Where should I eat in Roma?", history, "mexico-city");
  check("Tell me about Roma Norte in Mexico City", [], "mexico-city");
  check("Plan a trip to Roma, Italy", history, "rome", "plan");
  check("Tell me about Roma and the Colosseum", [], "rome");
});
