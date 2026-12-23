import { allowGuideAlias } from "../../guide-aliases.mjs";
import type { ChatTurn } from "../../assistant-protocol";
import type { Destination } from "../../data";

export const amountPattern = /(?:₦|ngn\s*|budget(?: of| is)?\s*|under\s*|up to\s*)([\d,.]+)\s*(million|k|m\b)?|([\d,.]+)\s*(million|k|m)?\s*(?:naira|ngn)\b/i;

function normalize(text: string) {
  return " " + text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
}

// Match the longest name at each position, while retaining the traveller's order.
const matchers = new WeakMap<Destination[], (text: string, context?: string) => Destination[]>();

function matcher(places: Destination[]) {
  const cached = matchers.get(places);
  if (cached) return cached;
  const aliases = new Map<string, Destination>();
  for (const place of places) {
    for (const alias of [place.name, place.id, ...place.name.split(" & "), ...place.aliases ?? []]) {
      aliases.set(normalize(alias).trim(), place);
    }
  }
  const pattern = new RegExp(" (?:" + [...aliases.keys()].sort((a, b) => b.length - a.length).join("|") + ")(?= )", "g");
  const find = (text: string, context = "") => {
    const value = normalize(text);
    const result = new Set<Destination>();
    for (const match of value.matchAll(pattern)) {
      if (value.slice(0, match.index).endsWith(" from")) continue;
      const name = match[0].trim();
      if (!allowGuideAlias(name, text, context)) continue;
      const place = aliases.get(name);
      if (place) result.add(place);
    }
    return [...result];
  };
  matchers.set(places, find);
  return find;
}

function ordinal(text: string) {
  const word = text.match(/\b(?:the )?(first|second|third|fourth|fifth) (?:one|place|option|destination|trip)\b|\b(?:option|number|choice) #?([1-5])\b/i);
  if (!word) return -1;
  return word[2] ? Number(word[2]) - 1 : ["first", "second", "third", "fourth", "fifth"].indexOf(word[1].toLowerCase());
}

const compareTrips = /\b(?:compar(?:e[ds]?|ing|ison)|versus|vs|better than|cheaper than|more expensive than|stack(?:s)? up against|how about .+ too)\b/i;

export function conversationIntent(message: string, history: ChatTurn[], places: Destination[], selected?: Destination) {
  const mentioned = matcher(places);
  let topic = selected;
  let comparing = false;
  let options: Destination[] = [];
  let hasPlan = false;
  function currentMentions(text: string) {
    const context = topic?.id ?? options.map(place => place.id).join(" ");
    const names = mentioned(text, context);
    if (!names.length && /\broma\b/i.test(text) && !allowGuideAlias("roma", text, context)) {
      return options.filter(place => place.id === "mexico-city" && !topic);
    }
    return names;
  }
  function resolve(text: string) {
    const names = currentMentions(text);
    const choice = options[ordinal(text)];
    if (names.length > 1) return names;
    if (choice) return [choice];
    if (names.length) {
      const other = names[0];
      if (comparing && /\b(?:add|include|also|as well|too)\b/i.test(text)) {
        return [...new Set([...options, other])];
      }
      if (topic && topic !== other && (hasPlan && /\b(?:add|include)\b/i.test(text) ||
        compareTrips.test(text))) {
        return [topic, other];
      }
      return names;
    }
    if (options.length > 1 && (comparing || /\b(?:compare|both|those|these|them|all three|all of|of the (?:two|three))\b/i.test(text)
      || (!topic && /\b(?:which|cheapest|best of)\b/i.test(text)))) return options;
    return topic ? [topic] : [];
  }
  for (const turn of history) {
    if (turn.role === "assistant") {
      if (turn.content.startsWith("Trip search")) {
        // A shortlist replaces an older single destination. Preserve its display order.
        options = Array.from(turn.content.matchAll(/\*\*([^*]+)\*\* —/g))
          .flatMap(([, name]) => places.find(place => place.name === name) ?? []);
        topic = undefined;
        comparing = false;
        hasPlan = false;
      } else if (turn.content.includes("**Day 1**") && turn.content.startsWith("**") && turn.content.split("\n")[0].includes(" · ")) {
        const route = mentioned(turn.content.split(" · ")[0]);
        comparing = route.length > 1;
        if (comparing) options = route;
        topic = comparing ? undefined : route[0] ?? topic;
        hasPlan = true;
      } else if (!topic && !options.length) {
        const suggestions = mentioned(turn.content);
        if (suggestions.length > 1) options = suggestions;
      }
      continue;
    }
    const targets = resolve(turn.content);
    if (targets.length > 1) {
      if (!comparing) hasPlan = false;
      options = targets;
      comparing = true;
      topic = undefined;
    } else if (targets.length) {
      if (topic !== targets[0]) hasPlan = false;
      topic = targets[0];
      comparing = false;
    }
  }
  const targets = resolve(message);
  const named = currentMentions(message)[0] ?? options[ordinal(message)];
  const destination = targets.length === 1 ? targets[0] : undefined;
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
    (!targets.length && !comparison && !options.length && (
      /\b(recommend\w*|suggest\w*|where (can|should|could|to)|destinations?|places to (go|visit)|getaways?|trip ideas)\b/i.test(message)
      || (amountPattern.test(message) && /\b(travel|trip|vacation|holiday|from)\b/i.test(message))
    ))
  );
  const revision = hasPlan && (destination === topic || targets.length > 1) &&
    /^(?:please |can you |could you )?(?:make|change|adjust|replace|add|remove|swap|revise|update|shorten|extend)\b/i.test(message);
  const multiPlan = targets.length > 1 && !discovery &&
    !compareTrips.test(message) && !/\b(?:which|cheaper|better)\b/i.test(message) &&
    !/^(?:why|how much|what does|tell me|explain|is|are|do|does|what is)\b/i.test(message) &&
    (revision || explicitPlan || /\b(?:plan|schedule|combine|visit both|multi[- ]city|multi[- ]destination|road trip|split|build .*trip|create .*trip)\b/i.test(message)
      || /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[ -]days?\b/i.test(message));
  const itinerary = multiPlan || (!!destination && !discovery && (revision ||
    (!/^(?:which|why|how much|what does|tell me|explain|compare)\b/i.test(message) &&
      (explicitPlan || /\b(?:plan(?:ning)? (?:a |my |the |our |for |me )|schedule\b|(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[ -]days?\b)/i.test(message)))));
  return { destination: discovery ? undefined : destination, discovery, itinerary,
    comparisonPlaces: !discovery && targets.length > 1 ? targets : [] };
}
