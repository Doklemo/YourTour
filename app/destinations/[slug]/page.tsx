"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCountry, getDestination } from "../../data";
import {
  Dropdown,
  type DropdownOption,
} from "../../components/Dropdown";
import majorCityData from "../../major-cities.json";
import { useFavorites } from "../../components/useFavorites";
import { ThemeSwitch } from "../../components/ThemeSwitch";
import { TravelAssistant } from "../../components/TravelAssistant";
import { useAssistantPage } from "../../components/useAssistantPage";
import { BrandLogo } from "../../components/BrandLogo";
import Link from "next/link";
import Image from "next/image";
import { findSavedPlan, localDate, planError, saveVisitPlan, TripConflict, type SavedPlan } from "../../saved-plans";
import { destinationBadges } from "../../destination-badges";
import { dayLabel, itineraryFor } from "../../itinerary";
import { useExchange } from "../../components/useExchange";
import "./location.css";

function GalleryPhoto({ src, preview, alt, sizes, thumbnail = false }: {
  src: string;
  preview?: string;
  alt: string;
  sizes: string;
  thumbnail?: boolean;
}) {
  const [failedSource, setFailedSource] = useState("");
  const imageRef = useRef<HTMLImageElement>(null);
  const source = preview && (thumbnail || failedSource === src) ? preview : src;
  const local = source.startsWith("/home/") || source.startsWith("/destinations/");
  useEffect(() => {
    if (!preview || source === preview) return;
    const timer = window.setTimeout(() => {
      if (!imageRef.current?.naturalWidth) setFailedSource(src);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [preview, source, src]);
  return (
    <Image
      ref={imageRef}
      src={source}
      alt={alt}
      width={thumbnail ? 120 : 1600}
      height={thumbnail ? 96 : 1000}
      sizes={sizes}
      loading={thumbnail ? "lazy" : "eager"}
      fetchPriority={thumbnail ? "low" : "high"}
      unoptimized={!local || failedSource === src}
      onError={source === preview || failedSource === src ? undefined : () => setFailedSource(src)}
      data-paris={src === "/home/paris.png" || undefined}
    />
  );
}

type OriginCountry = {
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

type GalleryImage = {
  url: string;
  preview?: string;
  alt: string;
  credit: string;
  source?: string;
  license?: string;
  licenseUrl?: string;
};

const currencies = {
  NGN: { label: "Nigerian naira" },
  USD: { label: "US dollar" },
  EUR: { label: "Euro" },
  GBP: { label: "British pound" },
  CAD: { label: "Canadian dollar" },
  AUD: { label: "Australian dollar" },
  GHS: { label: "Ghanaian cedi" },
  KES: { label: "Kenyan shilling" },
  ZAR: { label: "South African rand" },
  AED: { label: "UAE dirham" },
  JPY: { label: "Japanese yen" },
  MAD: { label: "Moroccan dirham" },
  THB: { label: "Thai baht" },
  BRL: { label: "Brazilian real" },
  EGP: { label: "Egyptian pound" },
  IDR: { label: "Indonesian rupiah" },
  MXN: { label: "Mexican peso" },
  TRY: { label: "Turkish lira" },
  TZS: { label: "Tanzanian shilling" },
  KRW: { label: "South Korean won" },
  NZD: { label: "New Zealand dollar" },
} as const;

type CurrencyCode = keyof typeof currencies;

const majorCities = majorCityData as Record<string, MajorCity[]>;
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

function formatPopulation(population: number) {
  if (population >= 1_000_000) {
    return `${(population / 1_000_000).toFixed(1)}m people`;
  }
  return `${Math.round(population / 1_000)}k people`;
}

function flagFromIso(isoA2: string) {
  if (isoA2.length !== 2) return "🌍";
  return String.fromCodePoint(
    ...isoA2
      .toUpperCase()
      .split("")
      .map((letter) => 127397 + letter.charCodeAt(0)),
  );
}

function originMultiplier(
  origin: OriginCountry | undefined,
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

export default function DestinationPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const destination = getDestination(params.slug);
  const country = destination ? getCountry(destination.countryId) : undefined;
  const [plannerOpen, setPlannerOpen] = useState(false);
  const plannerRef = useRef<HTMLDialogElement>(null);
  const { favorites, toggleFavorite, favoriteError } = useFavorites();
  const [originAttempt, setOriginAttempt] = useState(0);
  const [originFailed, setOriginFailed] = useState(false);
  const [origins, setOrigins] = useState<OriginCountry[]>([]);
  const [originIso, setOriginIso] = useState("NG");
  const [city, setCity] = useState("Lagos");
  const [days, setDays] = useState(5);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [style, setStyle] = useState("Comfort");
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const exchange = useExchange(currency);
  const [title, setTitle] = useState("");
  const [nightlyOverride, setNightly] = useState("");
  const [transportOverride, setTransport] = useState("");
  const [edits, setEdits] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [originalPlan, setOriginalPlan] = useState<SavedPlan>();
  const editingPlanId = originalPlan?.id;
  const [planLoadError, setPlanLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedPlanKey, setSavedPlanKey] = useState("");
  const [saveError, setSaveError] = useState("");
  const [galleryAttempt, setGalleryAttempt] = useState(0);
  const [gallery, setGallery] = useState<{ slug: string; photos: GalleryImage[]; cover?: Partial<GalleryImage> }>();
  const [previewIndex, setPreviewIndex] = useState(0);
  const galleryImages = useMemo(() => {
    if (!destination) return [];
    const current = gallery?.slug === destination.id ? gallery : undefined;
    const hero = current?.cover?.url ?? destination.image;
    return [
      { credit: "", ...current?.cover, url: hero, alt: destination.id === "paris" ? "The Eiffel Tower against a blue sky" : destination.name },
      ...(current?.photos ?? []).filter((photo) => photo.url !== hero),
    ];
  }, [destination, gallery]);
  const openGallery = useCallback((dialog: HTMLDialogElement | null) => {
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number | null>(
    null,
  );
  const assistantLaunch = useRef<HTMLButtonElement>(null);
  const assistant = useAssistantPage(assistantLaunch);
  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const id = search.get("plan");
    if (!id) {
      if (!search.has("build")) return;
      const frame = requestAnimationFrame(() => {
        const length = Number(search.get("days"));
        if (Number.isInteger(length) && length >= 1 && length <= 30) setDays(length);
        setPlannerOpen(true);
      });
      return () => cancelAnimationFrame(frame);
    }
    const frame = window.requestAnimationFrame(() => {
      const plan = findSavedPlan(id);
      if (!plan || plan.destinationId !== params.slug) {
        setPlanLoadError("This saved trip is unavailable on this device.");
        return;
      }

      const { originIso, city, startDate, days, adults, children, checkedItems } = plan;
      const currency = Object.hasOwn(currencies, plan.currency) ? plan.currency as CurrencyCode : "NGN";
      const style = ["Essential", "Comfort", "Premium"].includes(plan.style) ? plan.style : "Comfort";
      setOriginIso(originIso);
      setCity(city);
      setStartDate(startDate);
      setDays(days);
      setAdults(adults);
      setChildren(children);
      setStyle(style);
      setCurrency(currency);
      setCheckedItems(checkedItems);
      const title = plan.title ?? "";
      const transportOverride = plan.transportOverride ?? "";
      const nightlyOverride = plan.nightlyOverride ?? "";
      const itinerary = destination ? itineraryFor(destination, days, plan.itinerary) : [];
      const defaults = destination ? itineraryFor(destination, days) : [];
      const customDays: string[] = [];
      itinerary.forEach((entry, i) => {
        if (entry !== defaults[i]) customDays[i] = entry;
      });
      setEdits(customDays);
      setTitle(title);
      setNightly(nightlyOverride);
      setTransport(transportOverride);
      setOriginalPlan(plan);
      setSavedPlanKey(JSON.stringify({ originIso, city, startDate, days, adults, children, style, currency, checkedItems, title, transportOverride, nightlyOverride, itinerary }));
      if (new URLSearchParams(window.location.search).get("assistant") !== "1") setPlannerOpen(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [params.slug, destination]);

  useEffect(() => {
    if (!plannerOpen || assistant.open) return;
    const dialog = plannerRef.current;
    if (!dialog) return;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, [plannerOpen, assistant.open]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/destination-gallery/${params.slug}?v=3`, { signal: AbortSignal.timeout(15000) })
      .then((response) => {
        if (!response.ok) throw new Error("Gallery unavailable");
        return response.json();
      })
      .then((payload: { cover?: Partial<GalleryImage>; images?: GalleryImage[] }) => {
        if (!cancelled) setGallery({ slug: params.slug, cover: payload.cover, photos: payload.images?.slice(0, 6) ?? [] });
      })
      .catch(() => {
        if (!cancelled) setGallery({ slug: params.slug, photos: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [params.slug, galleryAttempt]);

  const showPreviousImage = useCallback(() => {
    setActiveGalleryIndex((current) =>
      current === null
        ? null
        : (current - 1 + galleryImages.length) % galleryImages.length,
    );
  }, [galleryImages.length]);

  const showNextImage = useCallback(() => {
    setActiveGalleryIndex((current) =>
      current === null ? null : (current + 1) % galleryImages.length,
    );
  }, [galleryImages.length]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/globe/countries.geojson", { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        const mapped = data.features
          .map(
            (feature: {
              properties: {
                ADMIN: string;
                ISO_A2: string;
                CONTINENT: string;
              };
            }) => ({
              name: feature.properties.ADMIN,
              isoA2: feature.properties.ISO_A2,
              continent: feature.properties.CONTINENT,
            }),
          )
          .filter(
            (item: OriginCountry) =>
              item.isoA2 && item.isoA2 !== "-99" && item.name,
          )
          .sort((a: OriginCountry, b: OriginCountry) =>
            a.name.localeCompare(b.name),
          );
        if (!mapped.length) throw new Error("Missing departure countries");
        setOrigins(mapped);
        setOriginFailed(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setOriginFailed(true);
        setOrigins([
          { name: "Nigeria", isoA2: "NG", continent: "Africa" },
          { name: "Ghana", isoA2: "GH", continent: "Africa" },
          { name: "United Kingdom", isoA2: "GB", continent: "Europe" },
          { name: "United States", isoA2: "US", continent: "North America" },
        ]);
      });
    return () => controller.abort();
  }, [originAttempt]);

  const selectedOrigin = origins.find((item) => item.isoA2 === originIso);
  const citySuggestions = majorCities[originIso] ?? [];
  const selectedCity = citySuggestions.find((item) => item.name === city);
  const travellers = adults + children * 0.65;
  const originOptions: DropdownOption<string>[] = origins.map((item) => ({
    value: item.isoA2,
    label: item.name,
    leading: flagFromIso(item.isoA2),
    meta: item.continent,
  }));
  const styleOptions: DropdownOption<string>[] = [
    { value: "Essential", label: "Essential", meta: "Value-led choices" },
    { value: "Comfort", label: "Comfort", meta: "Balanced everyday travel" },
    { value: "Premium", label: "Premium", meta: "Elevated stays & access" },
  ];
  const currencyOptions: DropdownOption<CurrencyCode>[] = Object.entries(
    currencies,
  ).map(([code, item]) => ({
    value: code as CurrencyCode,
    label: code,
    meta: item.label,
  }));
  const cityOptions: DropdownOption<string>[] = citySuggestions.map(
    (cityItem) => ({
      value: cityItem.name,
      label: cityItem.name,
      meta: `${selectedOrigin?.name ?? originIso} · ${formatPopulation(cityItem.population)}`,
    }),
  );

  const breakdown = useMemo(() => {
    if (!destination || !country) {
      return {
        transport: 0,
        stay: 0,
        food: 0,
        local: 0,
        experiences: 0,
        buffer: 0,
        total: 0,
        travelDistanceKm: 0,
        transportMode: "Estimated travel",
      };
    }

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
    const originCoordinate = selectedCity
      ? {
          latitude: selectedCity.latitude,
          longitude: selectedCity.longitude,
        }
      : undefined;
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
      transportMode = "International return flight";
      transport =
        destination.travelCost *
        originMultiplier(selectedOrigin, country.isoA2) *
        routeFactor *
        passengerUnits;
    }
    const dailyBase =
      destination.dailyCost * days * travellers * styleMultiplier[style];
    const nights = Math.max(days - 1, 0);
    const rooms = Math.ceil((adults + children) / 2);
    const nightly = nightlyOverride === "" ? destination.dailyCost * styleMultiplier[style] * 0.45 : Number(nightlyOverride);
    const stay = nights * rooms * nightly;
    if (transportOverride !== "") {
      transport = Number(transportOverride);
      transportMode = "Your group fare";
    }
    const food = dailyBase * 0.22;
    const local = dailyBase * 0.13;
    const experiences = dailyBase * 0.2;
    const subtotal = transport + stay + food + local + experiences;
    const buffer = subtotal * 0.1;

    return {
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
  }, [
    adults,
    children,
    country,
    days,
    destination,
    selectedCity,
    selectedOrigin,
    style,
    travellers,
    transportOverride,
    nightlyOverride,
  ]);

  const displayCurrency = exchange.quote ? currency : "NGN";
  const formatMoney = (value: number) =>
    new Intl.NumberFormat("en", {
      style: "currency",
      currency: displayCurrency,
      maximumFractionDigits: displayCurrency === "NGN" ? 0 : 2,
    }).format(value * (exchange.quote?.rate ?? 1));

  if (!destination || !country) {
    return (
      <main className="destination-missing">
        <span>Destination unavailable</span>
        <h1>This journey has not been mapped yet.</h1>
        <button type="button" onClick={() => router.push("/")}>
          Return to the globe
        </button>
      </main>
    );
  }

  const changeOrigin = (isoA2: string) => {
    setOriginIso(isoA2);
    setCity(majorCities[isoA2]?.[0]?.name ?? "");
  };

  const returnToCountry = () => {
    const search = new URLSearchParams(window.location.search);
    const back = new URLSearchParams(search.get("back") ?? "");
    if (editingPlanId || search.has("plan")) {
      router.push("/?tab=plans");
    } else if (search.get("from") === "home") {
      router.push(back.size ? "/?" + back : "/");
    } else {
      back.set("country", country.id);
      back.set("destination", destination.id);
      router.push("/?" + back);
    }
  };

  const itinerary = itineraryFor(destination, days, edits);
  const planInputs = { originIso, city, startDate, days, adults, children, style, currency, checkedItems, title, transportOverride, nightlyOverride, itinerary };
  const mapQuery = encodeURIComponent([destination.name, destination.region, country.name].join(", "));
  const validationError = planError(planInputs);
  const planKey = JSON.stringify(planInputs);
  const planSaved = savedPlanKey === planKey;

  const savePlan = async () => {
    const issue = planError(planInputs);
    if (issue) {
      setSaveError(issue);
      return;
    }
    const invalid = plannerRef.current?.querySelector<HTMLInputElement>("input:invalid");
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const plan = await saveVisitPlan({
        destinationId: destination.id,
        destination: destination.name,
        country: country.name,
        ...planInputs,
        estimatedTotal: Math.round(breakdown.total),
      }, originalPlan);
      setOriginalPlan(plan);
      setSavedPlanKey(planKey);
    } catch (error) {
      setSaveError(error instanceof TripConflict ? error.message : "This device couldn’t save your plan. Check browser storage and try again.");
    } finally {
      setSaving(false);
    }
  };

  const selectedPhoto = galleryImages[previewIndex] ?? galleryImages[0];
  const isSaved = favorites.includes(destination.id);

  return (
    <>
    <main className="location-details" hidden={assistant.open}>
      {favoriteError && <p className="storage-alert app-error" role="alert">{favoriteError}</p>}
      <header className="location-topline">
        <div className="location-topline-brand">
          <Link href="/" aria-label="YourTour home"><BrandLogo /></Link>
          <ThemeSwitch />
        </div>
        <div className="location-topline-title">
          <button className="location-round location-back" type="button" onClick={returnToCountry} aria-label={editingPlanId || planLoadError ? "Back to My Plan" : "Back to explore"} />
          <span>Location Details</span>
        </div>
      </header>

      {planLoadError && <p className="location-plan-error app-error" role="alert">{planLoadError}</p>}

      <section className="location-content" aria-labelledby="location-name">
        <div className="location-media">
          <div className="location-photo-frame">
            <button className="location-photo" type="button" onClick={() => setActiveGalleryIndex(galleryImages.indexOf(selectedPhoto))} aria-label={`Open photo gallery for ${destination.name}`}>
              <GalleryPhoto src={selectedPhoto.url} preview={selectedPhoto.preview} alt={selectedPhoto.alt}
                sizes="(max-width: 700px) 100vw, (max-width: 1023px) 60vw, 37vw" />
            </button>
            <button type="button" className={`location-round location-save ${isSaved ? "is-saved" : ""}`} aria-pressed={isSaved} aria-label={`Save ${destination.name}`} onClick={() => toggleFavorite(destination.id)} />
          </div>
          {gallery?.slug !== params.slug ? (
            <div className="photo-status" role="status">
              <span className="app-loading">Loading photos…</span>
              <div className="photo-placeholders" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => <span key={index} />)}
              </div>
            </div>
          ) : galleryImages.length === 1 && gallery.cover ? null : galleryImages.length === 1 ? (
            <div className="photo-status app-error" role="status">
              More photos unavailable.
              <button type="button" onClick={() => {
                setGallery(undefined);
                setGalleryAttempt(attempt => attempt + 1);
              }}>Retry</button>
            </div>
          ) : (
            <section className="location-gallery" aria-labelledby="location-gallery-title">
              <div className="location-gallery-heading">
                <h2 id="location-gallery-title">Photo gallery</h2>
                <button type="button" onClick={() => setActiveGalleryIndex(galleryImages.indexOf(selectedPhoto))}>View all {galleryImages.length} photos</button>
              </div>
              <div className="location-photo-pagination" aria-label="Choose a destination photo">
                {galleryImages.map((photo, index) => (
                  <button key={photo.url} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={selectedPhoto === photo} onClick={() => setPreviewIndex(index)}>
                    <GalleryPhoto src={photo.url} preview={photo.preview} alt="" thumbnail sizes="100px" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="location-summary">
          <div className="location-tags">
            {destinationBadges(destination).map((badge) => (
              <span key={badge.label}>
                {badge.image ? <Image src={badge.image} width={18} height={18} alt="" /> : <i aria-hidden="true">{badge.symbol}</i>}
                {badge.label}
              </span>
            ))}
          </div>
          <div className="location-name-row">
            <div>
              <h1 id="location-name">{destination.name}</h1>
              <p>{destination.region}, {country.name}</p>
            </div>
          </div>
          <dl className="location-facts">
            <div><dt>Best time</dt><dd>{destination.bestTime}</dd></div>
            <div><dt>Suggested stay</dt><dd>{destination.duration}</dd></div>
          </dl>
        </div>
        <div className="location-description">
          <p>{destination.description}</p>
          <p>{destination.story}</p>
          <h2>Things to do</h2>
          <ul>{destination.activities.map((activity) => <li key={activity}>{activity}</li>)}</ul>
          <section className="trip-map">
            <h2>Location map</h2>
            <iframe loading="lazy" title={destination.name + " map"} referrerPolicy="no-referrer-when-downgrade"
              src={"https://maps.google.com/maps?output=embed&q=" + mapQuery} />
            <a href={"https://www.google.com/maps/search/?api=1&query=" + mapQuery} target="_blank" rel="noreferrer">Open in Google Maps ↗</a>
          </section>
        </div>
        <div className="location-actions">
          <button className="location-primary" type="button" onClick={() => {
            setPlannerOpen(true);
          }}>
            {editingPlanId ? "Edit my visit plan" : "Build my visit plan"} <span className="location-arrow" aria-hidden="true" />
          </button>
          <button className="location-guide" type="button" aria-label="Ask YourTour AI" ref={assistantLaunch} onClick={assistant.show} />
        </div>
      </section>

      {activeGalleryIndex !== null && galleryImages[activeGalleryIndex] ? (
        <dialog
          ref={openGallery}
          className="gallery-lightbox"
          onCancel={() => setActiveGalleryIndex(null)}
          onKeyDown={event => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key === "ArrowLeft") showPreviousImage();
            if (event.key === "ArrowRight") showNextImage();
          }}
          aria-label={`${destination.name} photo gallery`}
          onClick={() => setActiveGalleryIndex(null)}
        >
          <div
            className="gallery-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="gallery-lightbox-topline">
              <span aria-live="polite">
                {destination.name} ·{" "}
                {String(activeGalleryIndex + 1).padStart(2, "0")} /{" "}
                {String(galleryImages.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => setActiveGalleryIndex(null)}
                aria-label="Close photo gallery"
              >
                ×
              </button>
            </div>
            <GalleryPhoto
              sizes="(max-width: 1200px) 94vw, 1120px"
              src={galleryImages[activeGalleryIndex].url}
              preview={galleryImages[activeGalleryIndex].preview}
              alt={galleryImages[activeGalleryIndex].alt}
            />
            <div className="gallery-lightbox-footer">
              {galleryImages[activeGalleryIndex].source && (
                <span>
                  <a href={galleryImages[activeGalleryIndex].source} target="_blank" rel="noreferrer">
                    Photo: {galleryImages[activeGalleryIndex].credit}
                  </a>
                  {galleryImages[activeGalleryIndex].license && <> · <a href={galleryImages[activeGalleryIndex].licenseUrl ?? galleryImages[activeGalleryIndex].source} target="_blank" rel="noreferrer">{galleryImages[activeGalleryIndex].license}</a></>}
                </span>
              )}
              {galleryImages.length > 1 && <div>
                <button
                  type="button"
                  onClick={showPreviousImage}
                  aria-label="Previous photo"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={showNextImage}
                  aria-label="Next photo"
                >
                  →
                </button>
              </div>}
            </div>
          </div>
        </dialog>
      ) : null}

      <dialog
        ref={plannerRef}
        className="planner-drawer location-planner"
        aria-labelledby="visit-plan-title"
        onCancel={(event) => {
          event.preventDefault();
          setPlannerOpen(false);
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
            setPlannerOpen(false);
          }
        }}
      >
        <div className="planner-drawer-topline">
          <h2 id="visit-plan-title">{editingPlanId ? "Edit Visit Plan" : "Your Visit Plan"} · {destination.name}</h2>
          <button
            type="button"
            onClick={() => setPlannerOpen(false)}
            aria-label="Close visit plan"
          >
            ×
          </button>
        </div>

        <div className="planner-scroll">
          <div className="planner-drawer-heading">
            <span>Plan with context</span>
            <h2>Know what this trip could take</h2>
            <p>
              Start with your route and travel style. We’ll turn them into an
              early budget, preparation list and arrival guide.
            </p>
          </div>

          <section className="planner-section">
            <div className="planner-section-title">
              <span aria-hidden="true">01</span>
              <h3>Your trip</h3>
            </div>
            {!origins.length && <p className="app-loading" role="status">Loading departure countries…</p>}
            {originFailed && (
              <div className="app-error" role="alert">
                Only a few departure countries are available.
                <button type="button" onClick={() => {
                  setOriginFailed(false);
                  setOrigins([]);
                  setOriginAttempt(attempt => attempt + 1);
                }}>Retry</button>
              </div>
            )}
            <div className="planner-fields">
              <label className="field-wide"><span>Trip name (optional)</span>
                <input type="text" maxLength={70} placeholder={destination.name} value={title} onChange={event => setTitle(event.target.value)} />
              </label>
              <div className="planner-field field-wide">
                <span>Starting country</span>
                <Dropdown
                  ariaLabel="Starting country"
                  value={originIso}
                  options={originOptions}
                  onChange={changeOrigin}
                  searchable
                  searchPlaceholder="Search countries"
                />
              </div>
              <div className="planner-field field-wide city-dropdown-field">
                <span>Starting city</span>
                <Dropdown
                  ariaLabel="Starting city"
                  value={city}
                  options={cityOptions}
                  onChange={setCity}
                  searchable
                  searchPlaceholder="Search cities"
                  allowCustomValue
                  customValueMeta="Use as departure city"
                />
              </div>
              <label>
                <span>Travel date</span>
                <span className="location-date-control">
                  <input
                    type="date"
                    min={localDate()}
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                  />
                </span>
              </label>
              <label>
                <span>Trip length</span>
                <span className="number-field">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={days || ""}
                    onChange={(event) =>
                      setDays(Number(event.target.value))
                    }
                  />
                  <small>days</small>
                </span>
              </label>
              <label>
                <span>Adults</span>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={adults || ""}
                  onChange={(event) =>
                    setAdults(Number(event.target.value))
                  }
                />
              </label>
              <label>
                <span>Children</span>
                <input
                  type="number"
                  min="0"
                  max="8"
                  value={children}
                  onChange={(event) =>
                    setChildren(Number(event.target.value))
                  }
                />
              </label>
              <div className="planner-field">
                <span>Travel style</span>
                <Dropdown
                  ariaLabel="Travel style"
                  value={style}
                  options={styleOptions}
                  onChange={setStyle}
                />
              </div>
              <div className="planner-field">
                <span>Show cost in</span>
                <Dropdown
                  ariaLabel="Display currency"
                  value={currency}
                  options={currencyOptions}
                  onChange={setCurrency}
                />
              </div>
            </div>
          </section>

          <section className="planner-section">
            <div className="planner-section-title">
              <span aria-hidden="true">02</span>
              <h3>Planning estimate</h3>
            </div>
            <details className="trip-quotes">
              <summary>Use your own prices</summary>
              <div className="planner-fields">
                <label><span>Group return fare (₦)</span>
                  <input type="number" min="0" step="any" placeholder="Estimate" value={transportOverride} onChange={e => setTransport(e.target.value)} />
                </label>
                <label><span>Room per night (₦)</span>
                  <input type="number" min="0" step="any" placeholder="Estimate" value={nightlyOverride} onChange={e => setNightly(e.target.value)} />
                </label>
              </div>
            </details>
            <div hidden={!!validationError}>
            <div className="planner-total">
              <span>
                {city || selectedOrigin?.name || "Your city"} to{" "}
                {destination.name} · {days} days
              </span>
              <strong>{formatMoney(breakdown.total)}</strong>
              <small>
                Early estimate for {adults + children} traveller
                {adults + children === 1 ? "" : "s"} · includes a 10% buffer
              </small>
            </div>
            <div className="cost-breakdown">
              <span className="route-cost">
                <i>
                  Return travel
                  <small>
                    {breakdown.transportMode}
                    {breakdown.travelDistanceKm
                      ? ` · about ${breakdown.travelDistanceKm.toLocaleString()} km`
                      : ""}
                  </small>
                </i>
                <strong>{formatMoney(breakdown.transport)}</strong>
              </span>
              <span>
                <i>Accommodation<small>{days - 1} {days === 2 ? "night" : "nights"} · {Math.ceil((adults + children) / 2)} {adults + children > 2 ? "rooms" : "room"}</small></i>
                <strong>{formatMoney(breakdown.stay)}</strong>
              </span>
              <span>
                <i>Meals</i>
                <strong>{formatMoney(breakdown.food)}</strong>
              </span>
              <span>
                <i>Local transport</i>
                <strong>{formatMoney(breakdown.local)}</strong>
              </span>
              <span>
                <i>Experiences</i>
                <strong>{formatMoney(breakdown.experiences)}</strong>
              </span>
              <span>
                <i>Planning buffer</i>
                <strong>{formatMoney(breakdown.buffer)}</strong>
              </span>
            </div>
            <p className="estimate-note">
              {destination.countryEstimate ? "Country average" : "Estimated daily cost"} of {formatMoney(destination.dailyCost)} per person
              before style adjustments. Room estimates use 45% per night for up to two guests.
              Food, local travel and activities use 22%, 13% and 20% per day, with children at 65%.
              Entered prices replace the corresponding estimates. The total includes a 10% buffer.
            </p>
            <p role="status" className="estimate-note">
              {currency !== "NGN" && (exchange.quote
                ? <a href="https://frankfurter.dev/" target="_blank" rel="noreferrer">Frankfurter · {exchange.quote.date} · ₦1,000 ≈ {formatMoney(1000)}</a>
                : exchange.loading ? "Checking rates · showing NGN" :
                  <>Rate unavailable · showing NGN. <button type="button" onClick={exchange.retry}>Retry</button></>)}
            </p>
            <p className="estimate-note">
              Return travel uses estimated distances and may use the country centre when local coordinates are unavailable. Check live fares before booking. City coordinates use{" "}
              <a
                href="https://www.geonames.org/"
                target="_blank"
                rel="noreferrer"
              >
                GeoNames
              </a>{" "}
              data.
            </p>
            </div>
          </section>

          <section className="planner-section">
            <div className="planner-section-title">
              <span aria-hidden="true">03</span>
              <h3>Before you book</h3>
            </div>
            <div className="readiness-grid">
              <article>
                <span>Entry & documents</span>
                <p>{country.entryNote}</p>
              </article>
              <article>
                <span>Health & insurance</span>
                <p>{country.healthNote}</p>
              </article>
              <article>
                <span>Money</span>
                <p>
                  Local currency: {country.currency}. Keep a payment backup and
                  notify your bank before international travel.
                </p>
              </article>
              <article>
                <span>Arrival</span>
                <p>
                  Likely gateway: {country.mainAirport}. Confirm onward
                  transport before you land.
                </p>
              </article>
              <article>
                <span>Language</span>
                <p>
                  {country.language}. Save key phrases and your accommodation
                  address offline.
                </p>
              </article>
              <article>
                <span>Connectivity</span>
                <p>{country.connectivity}</p>
              </article>
            </div>
          </section>

          <section className="planner-section">
            <div className="planner-section-title">
              <span aria-hidden="true">04</span>
              <h3>Day-by-day itinerary</h3>
            </div>
            {itinerary.map((entry, i) => (
              <div className="trip-day" key={i}>
                <label htmlFor={"day-" + i}>{dayLabel(i, startDate)}</label>
                <button type="button" disabled={!i} aria-label={`Move day ${i + 1} earlier`} onClick={() => {
                  const next = [...edits];
                  next[i - 1] = itinerary[i];
                  next[i] = itinerary[i - 1];
                  setEdits(next);
                }}>↑ Earlier</button>
                <textarea id={"day-" + i} rows={3} maxLength={1500} value={entry} onChange={event => {
                  const next = [...edits];
                  next[i] = event.target.value;
                  setEdits(next);
                }} />
              </div>
            ))}
          </section>

          <div className="planner-checklist">
            <strong>Your practical shortlist</strong>
            {[
              ["passport", "Check passport validity and destination entry rules"],
              ["insurance", "Compare travel insurance with medical and cancellation cover"],
              ["packing", `Plan for ${destination.bestTime} conditions and pack accordingly`],
              ["documents", "Save bookings, contacts and key documents for offline access"],
              ["transport", "Confirm airport transfers and local transport before departure"],
            ].map(([id, label]) => (
              <label key={id}>
                <input type="checkbox" checked={checkedItems.includes(id)} onChange={(event) => {
                  const checked = event.target.checked;
                  setCheckedItems((items) => checked ? [...items, id].sort() : items.filter((item) => item !== id));
                }} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <footer className="location-planner-footer">
          {(validationError || saveError) && <p className="app-error" role="alert">{validationError || saveError}</p>}
          <button className="location-primary" type="button" onClick={savePlan} disabled={saving || planSaved || !!validationError || !origins.length} aria-live="polite">
            {saving ? "Saving…" : planSaved ? "Visit plan saved" : editingPlanId ? "Save changes" : "Save this visit plan"}
            {planSaved ? <span aria-hidden="true">✓</span> : <span className="location-arrow" aria-hidden="true" />}
          </button>
          {planSaved && <button className="location-plan-return" type="button" onClick={() => router.push("/?tab=plans")}>Back to My Plan</button>}
        </footer>
      </dialog>
    </main>
      <TravelAssistant
        key={destination.id}
        open={assistant.open}
        onBack={assistant.back}
        destinationId={destination.id}
        destinationName={destination.name}
        onPlan={length => {
          if (length) setDays(length);
          assistant.back();
          setPlannerOpen(true);
        }}
        tripContext={{
          originIso, city, startDate, days, adults, children, style, currency: displayCurrency,
          estimatedTotal: formatMoney(breakdown.total),
          transportMode: breakdown.transportMode,
          travelDistanceKm: breakdown.travelDistanceKm,
        }}
      />
    </>
  );
}
