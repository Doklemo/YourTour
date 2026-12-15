const architecture = { label: "Architecture", image: "/location/architecture.png" };
const culture = { label: "Culture", image: "/location/culture.png" };
const nature = { label: "Nature", symbol: "🌿" };
const mountains = { label: "Mountains", symbol: "🏔️" };
const featuredBadges: Record<string, { label: string; image?: string; symbol?: string }[]> = {
  paris: [architecture, culture],
  kyoto: [architecture, culture],
  lekki: [nature, { label: "Wildlife", symbol: "🦜" }],
  fuji: [mountains, culture],
  dolomites: [mountains, { label: "Hiking", symbol: "🥾" }],
  obudu: [mountains, nature],
};

export function destinationBadges(place: { id: string; eyebrow: string }) {
  return featuredBadges[place.id] ?? [{ label: place.eyebrow, symbol: "📍" }];
}
