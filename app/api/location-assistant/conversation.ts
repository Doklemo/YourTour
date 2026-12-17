import type { ChatTurn } from "../../assistant-protocol";
import type { Destination } from "../../data";

export const amountPattern = /(?:₦|ngn\s*|budget(?: of| is)?\s*|under\s*|up to\s*)([\d,.]+)\s*(million|k|m\b)?|([\d,.]+)\s*(million|k|m)?\s*(?:naira|ngn)\b/i;

function normalize(text: string) {
  return " " + text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
}

function mentioned(text: string, places: Destination[]) {
  const value = normalize(text);
  let match: Destination | undefined;
  let longest = 0;
  for (const place of places) {
    for (const alias of [place.name, place.id, ...place.name.split(" & ")]) {
      const name = normalize(alias);
      const index = value.indexOf(name);
      if (name.length <= longest || index < 0 || value.slice(0, index).endsWith(" from")) continue;
      match = place;
      longest = name.length;
    }
  }
  return match;
}

function ordinal(text: string) {
  const word = text.match(/\b(?:the )?(first|second|third|fourth|fifth) (?:one|place|option|destination|trip)\b|\b(?:option|number|choice) #?([1-5])\b/i);
  if (!word) return -1;
  return word[2] ? Number(word[2]) - 1 : ["first", "second", "third", "fourth", "fifth"].indexOf(word[1].toLowerCase());
}

export function conversationIntent(message: string, history: ChatTurn[], places: Destination[], selected?: Destination) {
  let topic: Destination | undefined;
  let options: Destination[] = [];
  let hasPlan = false;
  for (const turn of history) {
    if (turn.role === "assistant") {
      if (turn.content.startsWith("Trip search")) {
        // A shortlist replaces an older single destination. Preserve its display order.
        options = Array.from(turn.content.matchAll(/\*\*([^*]+)\*\* —/g))
          .flatMap(([, name]) => places.find(place => place.name === name) ?? []);
        topic = undefined;
        hasPlan = false;
      } else if (turn.content.includes("**Day 1**")) {
        topic = mentioned(turn.content.split(" · ")[0], places) ?? topic;
        hasPlan = true;
      }
      continue;
    }
    const named = mentioned(turn.content, places) ?? options[ordinal(turn.content)];
    if (named && named !== topic) {
      topic = named;
      hasPlan = false;
    }
  }
  const named = mentioned(message, places) ?? options[ordinal(message)];
  const destination = selected ?? named ?? topic;
  const previousSearch = history.at(-1)?.role === "assistant" && history.at(-1)?.content.startsWith("Trip search");
  const explicitPlan = /\bitinerar(?:y|ies)\b|\bday.by.day\b/i.test(message);
  const newSearch = /\b(?:other|different|new|more|alternative) (?:destinations?|getaways?|trip ideas)\b|\bwhere (?:should|can|could) (?:i|we) (?:go|travel|fly) from\b|\b(?:recommend|suggest|find|show|which)\b.*\b(?:destinations?|getaways?|trip ideas)\b/i.test(message);
  const comparison = /\b(?:which|compare|between|those|these|them|of the two|of the three|better|cheapest)\b/i.test(message);
  const refinement = previousSearch && !named && !comparison && (
    amountPattern.test(message) || /^(?:from |make it |only |instead |cheaper|more affordable|\d+ |[₦$£€])/i.test(message)
    || !options.length
  );
  const discovery = !selected && !explicitPlan && (
    (newSearch && !named && !/\b(?:these|those|of the|of them)\b/i.test(message)) || refinement ||
    (!destination && !comparison && !options.length && (
      /\b(recommend\w*|suggest\w*|where (can|should|could|to)|destinations?|places to (go|visit)|getaways?|trip ideas)\b/i.test(message)
      || (amountPattern.test(message) && /\b(travel|trip|vacation|holiday|from)\b/i.test(message))
    ))
  );
  const revision = hasPlan && destination === topic &&
    /^(?:please |can you |could you )?(?:make|change|adjust|replace|add|remove|swap|revise|update|shorten|extend)\b/i.test(message);
  const itinerary = !!destination && !discovery && (revision ||
    (!/^(?:which|why|how much|what does|tell me|explain|compare)\b/i.test(message) &&
      (explicitPlan || /\b(?:plan(?:ning)? (?:a |my |the |our |for |me )|schedule\b|(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[ -]days?\b)/i.test(message))));
  return { destination: discovery ? undefined : destination, discovery, itinerary };
}
