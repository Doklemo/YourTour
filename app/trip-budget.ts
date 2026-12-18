import majorCityData from "./major-cities.json" with { type: "json" };
import catalogue from "./catalogue.json" with { type: "json" };
import type { Country, Destination } from "./data";

export type OriginCountry = {
  name: string;
  isoA2: string;
  continent: string;
};

type MajorCity = {
  name: string;
  latitude: number;
  longitude: number;
  population: number;
};

type Coordinate = {
  latitude: number;
  longitude: number;
};

export const majorCities = majorCityData as Record<string, MajorCity[]>;
const lagosCoordinate = { latitude: 6.455, longitude: 3.384 };
const destinationCoordinateOverrides: Record<string, Coordinate> = {
  obudu: { latitude: 6.668, longitude: 9.164 },
  olumo: { latitude: 7.155, longitude: 3.346 },
  lekki: { latitude: 6.441, longitude: 3.535 },
  yankari: { latitude: 9.753, longitude: 10.505 },
  calabar: { latitude: 4.975, longitude: 8.342 },
  "gurara-falls": { latitude: 9.302, longitude: 7.579 },
  "kajuru-castle": { latitude: 10.322, longitude: 7.684 },
  "zuma-rock": { latitude: 9.131, longitude: 7.234 },
  "gashaka-gumti": { latitude: 6.91, longitude: 11.22 },
  "idane-hills": { latitude: 7.1, longitude: 5.1 },
};

function normalizePlaceName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function haversineDistanceKm(from: Coordinate, to: Coordinate) {
  const earthRadiusKm = 6371;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) *
      Math.cos(toLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function originMultiplier(
  origin: Pick<OriginCountry, "isoA2" | "continent"> | undefined,
  destinationIso: string,
) {
  if (!origin) return 1;
  if (origin.isoA2 === destinationIso) return 0.18;
  if (origin.continent === "Africa") return 1;
  if (origin.continent === "Europe") return 0.86;
  if (origin.continent === "Asia") return 0.98;
  if (origin.continent === "North America") return 1.18;
  if (origin.continent === "South America") return 1.24;
  if (origin.continent === "Oceania") return 1.3;
  return 1.05;
}

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

// Scenario assumptions, not observed hotel rates. Count actual nights, excluding checkout.
function lodgingConditions(bestTime: string, startDate: string, nights: number) {
  const date = new Date(startDate + "T00:00:00Z");
  let seasonalNights = 0;
  let weekendNights = 0;
  const [first, last] = bestTime.split(" — ").map(month => months.indexOf(month));
  if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === startDate) {
    for (let i = 0; i < nights && i < 30; i++) {
      const month = date.getUTCMonth();
      if (first >= 0 && last >= 0 && (first <= last
        ? month >= first && month <= last : month >= first || month <= last)) seasonalNights++;
      if ([5, 6].includes(date.getUTCDay())) weekendNights++;
      date.setUTCDate(date.getUTCDate() + 1);
    }
  }
  return { seasonalNights, weekendNights };
}

export function tripBudget(destination: Destination, country: Country, selectedOrigin: Pick<OriginCountry, "isoA2" | "continent"> | undefined,
  { city, days, adults, children, style, startDate = "", transportOverride = "", nightlyOverride = "" }: {
    city: string; days: number; adults: number; children: number; style: string; startDate?: string; transportOverride?: string; nightlyOverride?: string;
  }, onward?: { nights: number; previous?: { latitude: number; longitude: number } }) {
  const selectedCity = selectedOrigin && majorCities[selectedOrigin.isoA2]?.find(item => normalizePlaceName(item.name) === normalizePlaceName(city));
  const travellers = adults + children * 0.65;
  const styleMultiplier: Record<string, number> = {
    Essential: 0.72,
    Comfort: 1,
    Premium: 1.68,
  };
  const destinationCities = majorCities[country.isoA2] ?? [];
  const normalizedDestination = normalizePlaceName(destination.name);
  const normalizedRegion = normalizePlaceName(destination.region);
  const matchedDestinationCity = destinationCities.find((item) => {
    const normalizedCity = normalizePlaceName(item.name);
    return (
      normalizedDestination === normalizedCity ||
      normalizedDestination.startsWith(`${normalizedCity} `) ||
      normalizedRegion === normalizedCity ||
      normalizedRegion.startsWith(`${normalizedCity} `)
    );
  });
  const destinationCoordinate =
    destinationCoordinateOverrides[destination.id] ??
    matchedDestinationCity ?? {
      latitude: country.latitude,
      longitude: country.longitude,
    };
  const originCoordinate = onward?.previous ?? (selectedCity
    ? {
        latitude: selectedCity.latitude,
        longitude: selectedCity.longitude,
      }
    : undefined);
  const travelDistanceKm = originCoordinate
    ? Math.round(haversineDistanceKm(originCoordinate, destinationCoordinate))
    : 0;
  const passengerUnits = adults + children * 0.72;
  let transportMode = "Estimated return travel";
  let transport: number;

  if (
    originCoordinate &&
    selectedOrigin?.isoA2 === country.isoA2
  ) {
    let perPassengerCost: number;
    if (travelDistanceKm <= 40) {
      transportMode = "Local road transfer";
      perPassengerCost = 12_000 + travelDistanceKm * 100;
    } else if (travelDistanceKm <= 180) {
      transportMode = "Regional road transfer";
      perPassengerCost = 18_000 + travelDistanceKm * 120;
    } else if (travelDistanceKm <= 550) {
      transportMode = "Intercity road or rail";
      perPassengerCost = 32_000 + travelDistanceKm * 150;
    } else {
      transportMode = "Domestic return flight";
      perPassengerCost = 70_000 + travelDistanceKm * 135;
    }
    const domesticPriceIndex = Math.min(
      4,
      Math.max(0.55, destination.dailyCost / 95_000),
    );
    transport = perPassengerCost * domesticPriceIndex * passengerUnits;
  } else if (selectedOrigin?.isoA2 === country.isoA2) {
    transportMode = "Domestic travel · city distance unavailable";
    transport = destination.travelCost * (country.isoA2 === "NG" ? 1 : 0.18) * passengerUnits;
  } else if (country.isoA2 === "NG" && selectedOrigin) {
    // Nigerian catalogue fares cover local travel only. Use the reverse route to
    // Lagos when available, otherwise a regional planning allowance.
    const reverse = catalogue.find(c => c.isoA2 === selectedOrigin.isoA2)?.destinations;
    const fare = reverse?.length
      ? reverse.reduce((sum, place) => sum + place.travelCost, 0) / reverse.length
      : (selectedOrigin.continent === "Africa" ? 620_000 : 1_500_000 * originMultiplier(selectedOrigin, country.isoA2));
    transportMode = reverse?.length ? "Return flight via Lagos + onward travel" : "Regional flight allowance + onward travel";
    transport = (fare + destination.travelCost) * passengerUnits;
  } else {
    const referenceDistanceKm = haversineDistanceKm(
      lagosCoordinate,
      destinationCoordinate,
    );
    const routeRatio =
      originCoordinate && referenceDistanceKm > 0
        ? travelDistanceKm / referenceDistanceKm
        : 1;
    const routeFactor = Math.min(1.65, Math.max(0.65, 0.65 + routeRatio * 0.35));
    transportMode = originCoordinate ? "International return flight" : "International flight · city distance unavailable";
    transport =
      destination.travelCost *
      originMultiplier(selectedOrigin, country.isoA2) *
      routeFactor *
      passengerUnits;
  }
  const rate = destination.dailyCost * (styleMultiplier[style] ?? 1);
  const dailyBase = rate * days * travellers;
  const nights = onward?.nights ?? Math.max(days - 1, 0);
  const rooms = Math.ceil((adults + children) / 2);
  const { seasonalNights, weekendNights } = lodgingConditions(destination.bestTime, startDate, nights);
  const nightly = rate * 0.45;
  const dateAdjustment = nightlyOverride === ""
    ? Math.round(rooms * nightly * (0.10 * seasonalNights + 0.05 * weekendNights)) : 0;
  const stay = Math.round(nights * rooms * (nightlyOverride === "" ? nightly : Number(nightlyOverride))) + dateAdjustment;
  if (transportOverride !== "") {
    transport = Number(transportOverride);
    transportMode = "Your group fare";
  }
  transport = Math.round(transport);
  const food = Math.round(dailyBase * 0.22);
  const local = Math.round(dailyBase * 0.13);
  const experiences = Math.round(dailyBase * 0.2);
  const subtotal = transport + stay + food + local + experiences;
  const buffer = Math.round(subtotal * 0.1);

  return {
    destinationCoordinate, seasonalNights, weekendNights, dateAdjustment,
    transport,
    stay,
    food,
    local,
    experiences,
    buffer,
    total: subtotal + buffer,
    travelDistanceKm,
    transportMode,
  };
}
