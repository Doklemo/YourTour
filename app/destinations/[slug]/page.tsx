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
import { findSavedPlan, saveVisitPlan } from "../../saved-plans";
import { destinationBadges } from "../../destination-badges";
import "./location.css";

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
  alt: string;
  credit: string;
  source?: string;
};

const currencies = {
  NGN: { label: "Nigerian naira", rate: 1 },
  USD: { label: "US dollar", rate: 0.00065 },
  EUR: { label: "Euro", rate: 0.00056 },
  GBP: { label: "British pound", rate: 0.00048 },
  CAD: { label: "Canadian dollar", rate: 0.00089 },
  AUD: { label: "Australian dollar", rate: 0.00099 },
  GHS: { label: "Ghanaian cedi", rate: 0.0067 },
  KES: { label: "Kenyan shilling", rate: 0.084 },
  ZAR: { label: "South African rand", rate: 0.0114 },
  AED: { label: "UAE dirham", rate: 0.00239 },
  JPY: { label: "Japanese yen", rate: 0.101 },
  MAD: { label: "Moroccan dirham", rate: 0.0061 },
  THB: { label: "Thai baht", rate: 0.0228 },
  BRL: { label: "Brazilian real", rate: 0.0035 },
  EGP: { label: "Egyptian pound", rate: 0.031 },
  IDR: { label: "Indonesian rupiah", rate: 10.7 },
  MXN: { label: "Mexican peso", rate: 0.0118 },
  TRY: { label: "Turkish lira", rate: 0.028 },
  TZS: { label: "Tanzanian shilling", rate: 1.7 },
  KRW: { label: "South Korean won", rate: 0.89 },
  NZD: { label: "New Zealand dollar", rate: 0.00105 },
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
  const { favorites, toggleFavorite } = useFavorites();
  const [origins, setOrigins] = useState<OriginCountry[]>([]);
  const [originIso, setOriginIso] = useState("NG");
  const [city, setCity] = useState("Lagos");
  const [days, setDays] = useState(5);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [style, setStyle] = useState("Comfort");
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [startDate, setStartDate] = useState("");
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [editingPlanId, setEditingPlanId] = useState<string>();
  const [planLoadError, setPlanLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedPlanKey, setSavedPlanKey] = useState("");
  const [saveError, setSaveError] = useState("");
  const [gallery, setGallery] = useState<{ slug: string; photos: GalleryImage[] }>();
  const [previewIndex, setPreviewIndex] = useState(0);
  const galleryImages = useMemo(() => {
    if (!destination) return [];
    const hero = destination.id === "paris" ? "/home/paris.png" : destination.image;
    const photos = gallery?.slug === destination.id ? gallery.photos : [];
    return [
      { url: hero, alt: destination.id === "paris" ? "The Eiffel Tower against a blue sky" : destination.name, credit: "" },
      ...photos.filter((photo) => photo.url !== hero),
    ];
  }, [destination, gallery]);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number | null>(
    null,
  );
  const assistantLaunch = useRef<HTMLButtonElement>(null);
  const assistant = useAssistantPage(assistantLaunch);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("plan");
    if (!id) return;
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
      setEditingPlanId(plan.id);
      setSavedPlanKey(JSON.stringify({ originIso, city, startDate, days, adults, children, style, currency, checkedItems }));
      if (new URLSearchParams(window.location.search).get("assistant") !== "1") setPlannerOpen(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [params.slug]);

  useEffect(() => {
    if (!plannerOpen) return;
    const dialog = plannerRef.current;
    if (!dialog) return;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, [plannerOpen]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/destination-gallery/${params.slug}`)
      .then((response) => response.json())
      .then((payload: { images?: GalleryImage[] }) => {
        if (!cancelled) setGallery({ slug: params.slug, photos: payload.images?.slice(0, 6) ?? [] });
      })
      .catch(() => {
        if (!cancelled) setGallery({ slug: params.slug, photos: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [params.slug]);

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
    if (activeGalleryIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveGalleryIndex(null);
      if (event.key === "ArrowLeft") showPreviousImage();
      if (event.key === "ArrowRight") showNextImage();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeGalleryIndex, showNextImage, showPreviousImage]);

  useEffect(() => {
    fetch("/globe/countries.geojson")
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
        setOrigins(mapped);
      })
      .catch(() => {
        setOrigins([
          { name: "Nigeria", isoA2: "NG", continent: "Africa" },
          { name: "Ghana", isoA2: "GH", continent: "Africa" },
          { name: "United Kingdom", isoA2: "GB", continent: "Europe" },
          { name: "United States", isoA2: "US", continent: "North America" },
        ]);
      });
  }, []);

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
    const stay = dailyBase * 0.45;
    const food = dailyBase * 0.22;
    const local = dailyBase * 0.13;
    const experiences = dailyBase * 0.2;
    const subtotal = transport + dailyBase;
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
  ]);

  const formatMoney = (value: number) =>
    new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "NGN" ? 0 : 2,
    }).format(value * currencies[currency].rate);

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
    router.push(editingPlanId || search.has("plan") ? "/?tab=plans" : search.get("from") === "home"
        ? "/"
        : `/?country=${country.id}&destination=${destination.id}`,
    );
  };

  const planInputs = { originIso, city, startDate, days, adults, children, style, currency, checkedItems };
  const planKey = JSON.stringify(planInputs);
  const planSaved = savedPlanKey === planKey;

  const savePlan = async () => {
    setSaving(true);
    setSaveError("");
    try {
      const plan = await saveVisitPlan({
        destinationId: destination.id,
        destination: destination.name,
        country: country.name,
        ...planInputs,
        estimatedTotal: Math.round(breakdown.total),
      }, editingPlanId);
      setEditingPlanId(plan.id);
      setSavedPlanKey(planKey);
    } catch {
      setSaveError("This device couldn’t save your plan. Check browser storage and try again.");
    } finally {
      setSaving(false);
    }
  };

  const selectedPhoto = galleryImages[previewIndex] ?? galleryImages[0];
  const isSaved = favorites.includes(destination.id);

  return (
    <>
    <main className="location-details" hidden={assistant.open}>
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

      {planLoadError && <p className="location-plan-error" role="alert">{planLoadError}</p>}

      <section className="location-content" aria-labelledby="location-name">
        <div className="location-media">
          <div className="location-photo-frame">
            <button className="location-photo" type="button" onClick={() => setActiveGalleryIndex(galleryImages.indexOf(selectedPhoto))} aria-label={`Open photo gallery for ${destination.name}`}>
              <img src={selectedPhoto.url} alt={selectedPhoto.alt} />
            </button>
            <button type="button" className={`location-round location-save ${isSaved ? "is-saved" : ""}`} aria-pressed={isSaved} aria-label={`Save ${destination.name}`} onClick={() => toggleFavorite(destination.id)} />
          </div>
          {galleryImages.length > 1 && (
            <section className="location-gallery" aria-labelledby="location-gallery-title">
              <div className="location-gallery-heading">
                <h2 id="location-gallery-title">Photo gallery</h2>
                <button type="button" onClick={() => setActiveGalleryIndex(galleryImages.indexOf(selectedPhoto))}>View all {galleryImages.length} photos</button>
              </div>
              <div className="location-photo-pagination" aria-label="Choose a destination photo">
                {galleryImages.map((photo, index) => (
                  <button key={photo.url} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={selectedPhoto === photo} onClick={() => setPreviewIndex(index)}>
                    <img src={photo.url} alt="" loading="lazy" />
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
                {badge.image ? <img src={badge.image} alt="" /> : <i aria-hidden="true">{badge.symbol}</i>}
                {badge.label}
              </span>
            ))}
          </div>
          <div className="location-name-row">
            <div>
              <h1 id="location-name">{destination.name}</h1>
              <p>{destination.region}, {country.name}</p>
            </div>
            <span className="location-rating" aria-label={`Rated ${destination.rating} out of 5`}>
              <img src="/location/star.svg" alt="" />{destination.rating}
            </span>
          </div>
          <dl className="location-facts">
            <div><dt>Best time</dt><dd>{destination.bestTime}</dd></div>
            <div><dt>Suggested stay</dt><dd>{destination.duration}</dd></div>
          </dl>
          <div className="location-description">
            <p>{destination.description}</p>
            <p>{destination.story}</p>
            <h2>Things to do</h2>
            <ul>{destination.activities.map((activity) => <li key={activity}>{activity}</li>)}</ul>
          </div>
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
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${destination.name} photo gallery`}
          onClick={() => setActiveGalleryIndex(null)}
        >
          <div
            className="gallery-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="gallery-lightbox-topline">
              <span>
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
            <img
              src={galleryImages[activeGalleryIndex].url}
              alt={galleryImages[activeGalleryIndex].alt}
            />
            <div className="gallery-lightbox-footer">
              {galleryImages[activeGalleryIndex].source && (
                <a href={galleryImages[activeGalleryIndex].source} target="_blank" rel="noreferrer">
                  Photo: {galleryImages[activeGalleryIndex].credit}
                </a>
              )}
              <div>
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
              </div>
            </div>
          </div>
        </div>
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
            <div className="planner-fields">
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
                    value={days}
                    onChange={(event) =>
                      setDays(Math.max(1, Number(event.target.value)))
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
                  value={adults}
                  onChange={(event) =>
                    setAdults(Math.max(1, Number(event.target.value)))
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
                    setChildren(Math.max(0, Number(event.target.value)))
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
                <i>Accommodation</i>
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
              This is a planning guide—not a live quote. The travel estimate
              now responds to the selected departure city, approximate
              straight-line distance and likely travel mode. Road conditions,
              live fares, seasonality and flight availability can change the
              final cost. City coordinates use{" "}
              <a
                href="https://www.geonames.org/"
                target="_blank"
                rel="noreferrer"
              >
                GeoNames
              </a>{" "}
              data.
            </p>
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
              <h3>A useful trip shape</h3>
            </div>
            <div className="trip-shape">
              <span>
                <i>Arrival</i>
                <strong>Settle in and keep the first day light</strong>
                <p>Airport transfer, local cash/data and neighbourhood orientation.</p>
              </span>
              <span>
                <i>Core days</i>
                <strong>{destination.activities.join(" · ")}</strong>
                <p>Book time-sensitive highlights, but leave recovery space.</p>
              </span>
              <span>
                <i>Departure</i>
                <strong>Protect the final half-day</strong>
                <p>Allow for checkout, transfers, traffic and airport formalities.</p>
              </span>
            </div>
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
          {saveError && <p role="alert">{saveError}</p>}
          <button className="location-primary" type="button" onClick={savePlan} disabled={saving || planSaved} aria-live="polite">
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
        tripContext={{
          ...planInputs,
          estimatedTotal: formatMoney(breakdown.total),
          transportMode: breakdown.transportMode,
          travelDistanceKm: breakdown.travelDistanceKm,
        }}
      />
    </>
  );
}
