export type Destination = {
  id: string;
  countryId: string;
  name: string;
  region: string;
  eyebrow: string;
  description: string;
  story: string;
  image: string;
  bestTime: string;
  duration: string;
  rating: string;
  dailyCost: number;
  travelCost: number;
  activities: string[];
};

export type Country = {
  id: string;
  name: string;
  code: string;
  isoA3: string;
  tagline: string;
  longitude: number;
  latitude: number;
  destinations: Destination[];
};

export const countries: Country[] = [
  {
    id: "nigeria",
    name: "Nigeria",
    code: "NG",
    isoA3: "NGA",
    tagline: "Highlands, heritage & untamed nature",
    longitude: 8,
    latitude: 9,
    destinations: [
      {
        id: "obudu",
        countryId: "nigeria",
        name: "Obudu",
        region: "Cross River",
        eyebrow: "Mountain escape",
        description:
          "Cool highland air, rolling green ridges and long mornings above the clouds.",
        story:
          "Obudu trades the familiar heat of the lowlands for winding mountain roads, deep green valleys and a slower rhythm. It is the kind of place that invites unhurried mornings, long walks and one more night than you planned.",
        image: "/destinations/obudu.jpg",
        bestTime: "Oct — Feb",
        duration: "3–4 days",
        rating: "4.8",
        dailyCost: 95000,
        travelCost: 145000,
        activities: ["Cable-car views", "Waterfall trails", "Highland picnics"],
      },
      {
        id: "olumo",
        countryId: "nigeria",
        name: "Olumo Rock",
        region: "Abeokuta, Ogun",
        eyebrow: "Living history",
        description:
          "Climb through ancient pathways and hear the stories that shaped Egba history.",
        story:
          "More than a viewpoint, Olumo Rock is a living record of refuge, resilience and community. Its pathways open onto wide views of Abeokuta while local guides connect the landscape to the people who protected and built around it.",
        image: "/destinations/olumo.jpg",
        bestTime: "Nov — Mar",
        duration: "1–2 days",
        rating: "4.6",
        dailyCost: 65000,
        travelCost: 45000,
        activities: ["Guided rock climb", "Heritage stories", "City viewpoints"],
      },
      {
        id: "lekki",
        countryId: "nigeria",
        name: "Lekki Conservation",
        region: "Lagos",
        eyebrow: "Urban nature",
        description:
          "A canopy-level walk through wetlands, woodland and quiet pockets of wild Lagos.",
        story:
          "Just beyond Lagos traffic is a protected stretch of wetland and woodland where the city falls quiet. The canopy walkway creates a rare elevated view across the reserve and makes the visit feel adventurous without leaving town.",
        image: "/destinations/lekki.jpg",
        bestTime: "Nov — Feb",
        duration: "Half day",
        rating: "4.7",
        dailyCost: 48000,
        travelCost: 18000,
        activities: ["Canopy walk", "Bird watching", "Nature photography"],
      },
    ],
  },
  {
    id: "italy",
    name: "Italy",
    code: "IT",
    isoA3: "ITA",
    tagline: "Coastlines, old cities & alpine silence",
    longitude: 12,
    latitude: 42,
    destinations: [
      {
        id: "amalfi",
        countryId: "italy",
        name: "Amalfi Coast",
        region: "Campania",
        eyebrow: "Coastal escape",
        description:
          "Cliffside villages, quiet coves and slow Mediterranean evenings.",
        story:
          "The Amalfi Coast rewards slow travel. Roads curl above the sea, villages stack up the cliffs and every terrace seems designed for sunset. Boats, walking paths and long lunches reveal a coast that feels different from every angle.",
        image: "/destinations/amalfi.jpg",
        bestTime: "Apr — Jun",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 240000,
        travelCost: 1350000,
        activities: ["Coastal boat day", "Path of the Gods", "Village dining"],
      },
      {
        id: "dolomites",
        countryId: "italy",
        name: "The Dolomites",
        region: "Northern Italy",
        eyebrow: "Alpine adventure",
        description:
          "Sculpted peaks, mirror lakes and trails that open into impossible views.",
        story:
          "The Dolomites turn every journey between villages into part of the experience. Pale limestone towers rise over meadows and lakes, with mountain refuges providing warm stops between panoramic walks.",
        image: "/destinations/dolomites.jpg",
        bestTime: "Jun — Sep",
        duration: "5–7 days",
        rating: "4.9",
        dailyCost: 210000,
        travelCost: 1420000,
        activities: ["Alpine hiking", "Lake drives", "Mountain refugios"],
      },
      {
        id: "venice",
        countryId: "italy",
        name: "Venice",
        region: "Veneto",
        eyebrow: "City of water",
        description:
          "A maze of canals, hidden courtyards and luminous evenings on the lagoon.",
        story:
          "Venice is best understood away from the shortest route. Each bridge opens a new composition of water, stone and daily life, while the quieter islands and neighbourhoods bring texture beyond the familiar landmarks.",
        image: "/destinations/venice.jpg",
        bestTime: "Mar — May",
        duration: "3–4 days",
        rating: "4.7",
        dailyCost: 260000,
        travelCost: 1380000,
        activities: ["Lagoon crossing", "Hidden Venice walk", "Murano studios"],
      },
    ],
  },
  {
    id: "japan",
    name: "Japan",
    code: "JP",
    isoA3: "JPN",
    tagline: "Ancient rituals, future cities & sacred peaks",
    longitude: 138,
    latitude: 36,
    destinations: [
      {
        id: "kyoto",
        countryId: "japan",
        name: "Kyoto",
        region: "Kansai",
        eyebrow: "Cultural journey",
        description:
          "Temple mornings, lantern-lit lanes and gardens designed for stillness.",
        story:
          "Kyoto reveals itself through rhythm: an early temple visit, a garden contemplated slowly and an evening walk through lanes of warm timber and paper light. Its most memorable moments often arrive between the major sights.",
        image: "/destinations/kyoto.jpg",
        bestTime: "Mar — May",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 190000,
        travelCost: 1850000,
        activities: ["Temple trail", "Tea ceremony", "Gion evening walk"],
      },
      {
        id: "fuji",
        countryId: "japan",
        name: "Fuji Five Lakes",
        region: "Yamanashi",
        eyebrow: "Nature & stillness",
        description:
          "Lake reflections, forest paths and an iconic mountain changing with the light.",
        story:
          "Around the northern base of Mount Fuji, five lakes create room to pause. Clear mornings bring the sharpest mountain views; later hours are for cycling, forest walks and hot springs beneath a changing sky.",
        image: "/destinations/fuji.jpg",
        bestTime: "Apr — Oct",
        duration: "2–3 days",
        rating: "4.8",
        dailyCost: 155000,
        travelCost: 1850000,
        activities: ["Lakeside cycling", "Fuji viewpoints", "Onsen evening"],
      },
      {
        id: "tokyo",
        countryId: "japan",
        name: "Tokyo After Dark",
        region: "Tokyo",
        eyebrow: "Electric city",
        description:
          "Immersive art, tiny listening bars and neighbourhoods that never repeat.",
        story:
          "Tokyo becomes a collection of distinct worlds after sunset. A single evening can move from precise counter dining to glowing crossings, quiet listening rooms and skyline views that make the city feel endless.",
        image: "/destinations/tokyo.jpg",
        bestTime: "Mar — May",
        duration: "4–7 days",
        rating: "4.8",
        dailyCost: 220000,
        travelCost: 1820000,
        activities: ["Night food tour", "Digital art museum", "City observatory"],
      },
    ],
  },
];

export const countriesByIso = new Map(
  countries.map((country) => [country.isoA3, country]),
);

export const destinations = countries.flatMap((country) => country.destinations);

export function getDestination(id: string) {
  return destinations.find((destination) => destination.id === id);
}

export function getCountry(id: string) {
  return countries.find((country) => country.id === id);
}
