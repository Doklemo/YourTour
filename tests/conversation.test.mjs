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
