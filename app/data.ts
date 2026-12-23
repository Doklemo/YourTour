import catalogue from "./catalogue.json";

export type Destination = {
  aliases?: string[];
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
  theme?: string;
  countryEstimate?: boolean;
  dailyCost: number;
  travelCost: number;
  activities: string[];
};

export type Country = {
  id: string;
  name: string;
  code: string;
  isoA3: string;
  isoA2: string;
  tagline: string;
  longitude: number;
  latitude: number;
  language: string;
  currency: string;
  mainAirport: string;
  entryNote: string;
  healthNote: string;
  connectivity: string;
  destinations: Destination[];
};

const localCovers: Record<string, string> = {
  "lekki": "/destinations/lekki.jpg",
  "amalfi": "/destinations/amalfi.jpg",
  "dolomites": "/destinations/dolomites.jpg",
  "kyoto": "/destinations/kyoto.jpg",
  "tokyo": "/destinations/tokyo.jpg",
  "paris": "/home/paris.png"
};

export const countries: Country[] = catalogue.map(country => ({
  ...country,
  destinations: country.destinations.map(place => ({
    ...place,
    countryId: country.id,
    image: localCovers[place.id] ?? "/api/destination-image/" + place.id + "?v=11",
  })),
}));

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
