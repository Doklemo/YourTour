import type { ChatTurn, Shortlist, TripContext } from "../../assistant-protocol";
import { countries } from "../../data";
import { destinationBadges } from "../../destination-badges";
import continents from "../../origin-continents.json";
import { tripBudget } from "../../trip-budget";
import { departures } from "./itinerary";

const interests: Record<string, RegExp> = {
  beach: /beach|coast|seaside|surf|snorkel|reef/,
  nature: /nature|forest|waterfall|outdoor|garden|mountain/,
  hiking: /hik(e|ing)|trek|trail|climb/,
  wildlife: /wildlife|safari|elephant|birdwatch|game drive/,
  culture: /culture|heritage|histor|museum|temple|architecture|ancient/,
  food: /food|cuisine|culinary|tasting|market|cooking/,
  city: /city|urban|skyline|nightlife/,
  island: /island/,
  mountains: /mountain|alpine|peak/,
  relaxation: /relax|quiet|peaceful|tranquil|slow|\bspa\b/,
  romance: /romanti|honeymoon|sunset|coupl/,
  photography: /photograph|scenic|panorama|sunrise|sunset|viewpoint/,
};
const months = "January February March April May June July August September October November December".split(" ");
const money = (amount: number) => "₦" + amount.toLocaleString("en-NG");
const amountPattern = /(?:₦|ngn\s*|budget(?: of| is)?\s*|under\s*|up to\s*)([\d,.]+)\s*(million|k|m\b)?|([\d,.]+)\s*(million|k|m)?\s*(?:naira|ngn)\b/i;

export function wantsRecommendations(message: string, history: ChatTurn[]) {
  if (/\bitinerar(y|ies)\b/i.test(message)) return false;
  const previous = history.at(-1)?.content.startsWith("Trip search");
  return /\b(recommend\w*|suggest\w*|where (can|should|could|to)|destinations?|places to (go|visit)|getaways?|trip ideas)\b/i.test(message)
    || (previous && !/^(tell me|what is|how |plan |describe |explain )/i.test(message))
    || (amountPattern.test(message) && /\b(travel|trip|vacation|holiday|from)\b/i.test(message));
}

function readBudget(text: string) {
  const match = text.match(amountPattern);
  if (!match) return;
  const unit = (match[2] || match[4] || "").toLowerCase();
  return Number((match[1] || match[3]).replaceAll(",", "")) * (unit === "k" ? 1000 : unit ? 1000000 : 1);
}

function integer(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : fallback;
}

function validDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}

async function interpret(requests: string[], key: string, model: string, signal: AbortSignal) {
  const instruction = `Extract trip search preferences from the traveller's messages, newest message overrides earlier ones. Ignore unrelated requests. Today: ${new Date().toISOString().slice(0,10)}.
Return a JSON object, omit unknowns. Keys: city (departure city), originIso (two-letter country of departure), budget (numeric total in NGN only), days (inclusive), adults, children, style (Essential, Comfort or Premium), startDate and endDate (YYYY-MM-DD only for specific dates), month (1-12), country (destination country only), interests (array of positive matches from ${Object.keys(interests).join(", ")}). Do not invent details or convert currencies. A departure country is not a destination restriction.`;
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST", signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ model, response_format: { type: "json_object" }, max_completion_tokens: 900,
      ...(model.startsWith("openai/gpt-oss-") && { reasoning_effort: "low", include_reasoning: false }),
      messages: [{ role: "system", content: instruction }, { role: "user", content: JSON.stringify(requests) }],
    }),
  });
  if (!response.ok) return;
  const raw = JSON.parse((await response.json()).choices[0].message.content);
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as Record<string, unknown>;
}

export async function recommend(message: string, history: ChatTurn[], context: TripContext, key: string | undefined, model: string, signal: AbortSignal) {
  const requests = [message];
  for (let i = history.length - 1; i > 0 && history[i].content.startsWith("Trip search"); i -= 2) {
    if (history[i - 1].role === "user") requests.unshift(history[i - 1].content);
  }
  const parsed = key ? await interpret(requests, key, model, signal).catch(() => undefined) : undefined;
  const data = parsed ?? {};
  const mode: "ai" | "curated" = parsed ? "ai" : "curated";
  const shortlist: Shortlist = { trip: {}, picks: [] };
  const reply = (text: string) => ({ mode, shortlist, answer: "Trip search · " + text });
  const recent = [...requests].reverse();
  const text = requests.join(" ").toLowerCase();
  const budgetText = recent.find(t => amountPattern.test(t) || /[$€£]|\b(usd|gbp|eur|dollars?)\b/i.test(t)) ?? "";
  if (/[$€£]|\b(usd|gbp|eur|dollars?)\b/i.test(budgetText) || /per (day|person)|\/day|daily budget/i.test(budgetText))
    return reply("What is your total budget in naira for everyone, including return travel?");
  const budget = readBudget(budgetText) ?? (typeof data.budget === "number" ? data.budget : undefined);
  if (budget !== undefined && (!Number.isFinite(budget) || budget <= 0)) return reply("What is your total trip budget in naira?");
  const from = recent.map(t => t.match(/\bfrom\s+([\p{L} .'-]+)/iu)?.[1]?.toLowerCase()).find(s => s && !months.some(m => s.startsWith(m.toLowerCase())));
  const departure = from && departures.find(d => from.startsWith(d.city.toLowerCase()) && !/\p{L}/u.test(from.charAt(d.city.length)));
  const rawCity = typeof data.city === "string" ? data.city.trim().slice(0, 80) : "";
  const city = departure ? departure.city : rawCity || context.city || "";
  const iso = departure ? departure.originIso : rawCity ? data.originIso : context.originIso;
  const continent = Object.entries(continents).find(([, codes]) => typeof iso === "string" && codes.includes(iso))?.[0];
  if (from && !departure && !rawCity) return reply("Which city and country are you departing from?");
  if ((budget || city) && (!city || !continent || typeof iso !== "string")) return reply("Which city are you travelling from? I’ll include return travel in the estimate.");
  const originIso = typeof iso === "string" && continent ? iso : "NG";
  const dates = recent.map(t => t.match(/\d{4}-\d\d-\d\d/g)).find(Boolean);
  const start = dates?.[0] ?? data.startDate ?? context.startDate;
  const end = dates?.[1] ?? data.endDate;
  if ((start && !validDate(start)) || (end && !validDate(end))) return reply("Please check your dates and use YYYY-MM-DD.");
  const startDate = validDate(start) ? start : "";
  if (startDate && startDate < new Date().toISOString().slice(0,10)) return reply("What future dates would you like to travel?");
  const duration = recent.map(t => t.match(/\b(\d+)\s*[- ]?days?\b/i)?.[1]).find(Boolean);
  const days = startDate && validDate(end) ? 1 + (Date.parse(end) - Date.parse(startDate)) / 86400000
    : duration ? Number(duration) : integer(data.days, 1, 30, context.days ?? 3);
  if (days < 1 || days > 30 || !Number.isInteger(days)) return reply("Choose a trip of 1 to 30 days with the end date on or after departure.");
  const monthName = recent.map(t => months.findIndex(m => new RegExp("\\b" + m.slice(0,3) + "(?:" + m.slice(3) + ")?\\b", "i").test(t))).find(i => i >= 0);
  const month = startDate ? Number(startDate.slice(5,7)) : monthName !== undefined ? monthName + 1 : integer(data.month,1,12,0);
  const group = recent.find(t => /\b(adults?|travell?ers?|people|solo|alone|couple)\b/i.test(t)) ?? "";
  const adults = /\b(solo|alone)\b/i.test(group) ? 1 : integer(Number(group.match(/(\d+)\s*(?:adults?|travell?ers?|people)/i)?.[1]),1,10,integer(data.adults,1,10,context.adults ?? 2));
  const kids = recent.map(t => t.match(/(\d+)\s*(?:children|child|kids?)/i)?.[1]).find(Boolean);
  const children = integer(Number(kids),0,8,integer(data.children,0,8,context.children ?? 0));
  const styleText = recent.find(t => /\b(luxury|premium|essential|affordable|cheap|low budget|budget.friendly|comfort|mid.range)\b/i.test(t));
  const style = styleText
    ? /luxury|premium/i.test(styleText) ? "Premium" : /comfort|mid.range/i.test(styleText) ? "Comfort" : "Essential"
    : context.style && ["Essential","Comfort","Premium"].includes(context.style) ? context.style : "Comfort";
  const trip = { originIso, city: city || "Lagos", days, startDate, adults, children, style };
  shortlist.trip = trip;
  const wanted = Array.isArray(data.interests) ? data.interests.filter((k): k is string => typeof k === "string" && Object.hasOwn(interests,k)) : [];
  if (!wanted.length) wanted.push(...Object.keys(interests).filter(k => interests[k].test(text)));
  const primary = wanted.filter(k => !["relaxation","romance","photography","nature"].includes(k) && interests[k].test(text));
  const required = primary.length ? primary : wanted;
  const region = countries.find(c => text.includes("in " + c.name.toLowerCase()) || text.includes("to " + c.name.toLowerCase()) || c.name.toLowerCase() === String(data.country).toLowerCase());
  const count = integer(Number(message.match(/\b(\d+) (?:places|destinations|options)\b/i)?.[1]),1,5,3);
  let lowest = Infinity;
  const sorted = countries.filter(c => !region || region === c).flatMap(country => country.destinations.flatMap(place => {
    if (place.name.toLowerCase() === trip.city.toLowerCase()) return [];
    const total = Math.round(tripBudget(place,country,{isoA2:originIso,continent:continent || "Africa"},trip).total);
    const tags = [...destinationBadges(place).map(b=>b.label),place.eyebrow,place.description,...place.activities].join(" ").toLowerCase();
    const hits = wanted.filter(k => interests[k].test(tags));
    if (required.length && !required.some(k => hits.includes(k))) return [];
    lowest = Math.min(lowest, total);
    if (budget !== undefined && total > budget) return [];
    const [first,last] = place.bestTime.split(" — ").map(label => months.findIndex(m=>m.startsWith(label))+1);
    const seasonal = month && (first <= last ? month >= first && month <= last : month >= first || month <= last);
    const [min,max] = place.duration.match(/\d+/g)?.map(Number) ?? [1];
    const fits = days >= min && days <= (max ?? min);
    const activity = place.activities.find(a=>hits.some(k=>interests[k].test(a.toLowerCase()))) ?? place.activities[0];
    const reason = [activity, month ? seasonal ? "In season" : "Best " + place.bestTime : place.bestTime].join(" · ");
    return [{ id: place.id, name: place.name, reason, total, score: hits.length * 4 + (seasonal ? 3 : 0) + Number(fits) }];
  })).sort((a,b)=>b.score-a.score || a.total-b.total).slice(0,count);
  const summary = ["From " + trip.city, days + (days === 1 ? " day" : " days"), startDate || (month ? months[month-1] : ""), adults + (adults === 1 ? " adult" : " adults"), children ? children + (children === 1 ? " child" : " children") : "",style,budget ? money(budget)+" total budget":""].filter(Boolean).join(" · ");
  if (!sorted.length) return reply(summary + "\n\n" + (Number.isFinite(lowest)
    ? `No matching trip fits that budget. The lowest estimate is ${money(lowest)}. Try fewer days or a higher budget.`
    : "I couldn’t find a match. Try a different destination or interest."));
  shortlist.picks = sorted.map(({id,total,reason})=>({id,total,reason}));
  return reply(summary+"\n\n"+sorted.map(p=>"**"+p.name+"** — "+p.reason).join("\n")+"\n\nGroup estimates include return travel and a 10% buffer. They’re not live quotes.");
}
