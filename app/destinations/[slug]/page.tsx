"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCountry, getDestination } from "../../data";
import {
  Dropdown,
  type DropdownOption,
} from "../../components/Dropdown";
import majorCityData from "../../major-cities.json";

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
  source: string;
};

type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: "ai" | "curated";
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
  const [origins, setOrigins] = useState<OriginCountry[]>([]);
  const [originIso, setOriginIso] = useState("NG");
  const [city, setCity] = useState("Lagos");
  const [days, setDays] = useState(5);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [style, setStyle] = useState("Comfort");
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [startDate, setStartDate] = useState("");
  const [planSaved, setPlanSaved] = useState(false);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number | null>(
    null,
  );
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [assistantError, setAssistantError] = useState("");
  const [assistantMessages, setAssistantMessages] = useState<
    AssistantMessage[]
  >(() => [
    {
      id: "welcome",
      role: "assistant",
      content: `Ask me anything about planning a visit to ${destination?.name ?? "this destination"}. I’ll use YourTour’s curated guide and your trip estimate.`,
      mode: "curated",
    },
  ]);

  useEffect(() => {
    if (!assistantOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAssistantOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [assistantOpen]);

  useEffect(() => {
    if (!plannerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPlannerOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [plannerOpen]);

  useEffect(() => {
    let cancelled = false;
    setGalleryLoading(true);
    fetch(`/api/destination-gallery/${params.slug}`)
      .then((response) => response.json())
      .then((payload: { images?: GalleryImage[] }) => {
        if (!cancelled) setGalleryImages(payload.images?.slice(0, 6) ?? []);
      })
      .catch(() => {
        if (!cancelled) setGalleryImages([]);
      })
      .finally(() => {
        if (!cancelled) setGalleryLoading(false);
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

  const askAssistant = async (question: string) => {
    const message = question.trim();
    if (!message || assistantBusy || !destination) return;

    const userMessage: AssistantMessage = {
      id: `user-${params.slug}-${assistantMessages.length}`,
      role: "user",
      content: message,
    };
    setAssistantMessages((current) => [...current, userMessage]);
    setAssistantInput("");
    setAssistantError("");
    setAssistantBusy(true);

    try {
      const response = await fetch("/api/location-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: destination.id,
          message,
          history: assistantMessages.slice(-8).map(({ role, content }) => ({
            role,
            content,
          })),
          tripContext: {
            originIso,
            city,
            startDate,
            days,
            adults,
            children,
            style,
            currency,
            estimatedTotal: formatMoney(breakdown.total),
            transportMode: breakdown.transportMode,
            travelDistanceKm: breakdown.travelDistanceKm,
          },
        }),
      });
      const payload = (await response.json()) as {
        answer?: string;
        mode?: "ai" | "curated";
        error?: string;
      };
      if (!response.ok || !payload.answer) {
        throw new Error(payload.error ?? "The guide could not answer just now.");
      }
      setAssistantMessages((current) => [
        ...current,
        {
          id: `assistant-${params.slug}-${current.length}`,
          role: "assistant",
          content: payload.answer ?? "",
          mode: payload.mode ?? "curated",
        },
      ]);
    } catch (error) {
      setAssistantError(
        error instanceof Error
          ? error.message
          : "The guide could not answer just now.",
      );
    } finally {
      setAssistantBusy(false);
    }
  };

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

  const returnToCountry = () =>
    router.push(
      `/?country=${country.id}&destination=${destination.id}`,
    );

  const savePlan = () => {
    window.localStorage.setItem(
      "yourtour-saved-plan",
      JSON.stringify({
        destinationId: destination.id,
        destination: destination.name,
        country: country.name,
        originIso,
        city,
        startDate,
        days,
        adults,
        children,
        style,
        currency,
        estimatedTotal: Math.round(breakdown.total),
        savedAt: new Date().toISOString(),
      }),
    );
    setPlanSaved(true);
  };

  return (
    <main
      className="destination-page"
      style={{ backgroundImage: `url(${destination.image})` }}
    >
      <div className="destination-page-overlay" />

      <header className="destination-header">
        <button
          className="back-to-globe"
          type="button"
          onClick={returnToCountry}
        >
          <span aria-hidden="true">←</span>
          Back to {country.name}
        </button>
        <a className="destination-brand" href="/" aria-label="YourTour home">
          <img
            className="brand-logo-image"
            src="/brand/yourtour-logo.png"
            alt="YourTour"
          />
        </a>
        <span className="destination-location">
          {country.name} · {destination.region}
        </span>
      </header>

      <section className="destination-story">
        <div className="story-main">
          <span className="story-kicker">{destination.eyebrow}</span>
          <h1>{destination.name}</h1>
          <p>{destination.description}</p>
          <section className="destination-gallery" aria-label={`${destination.name} photo highlights`}>
            <div className="destination-gallery-heading">
              <span>Photo highlights</span>
              <small>
                {galleryLoading
                  ? "Finding local views"
                  : `${galleryImages.length} community photographs`}
              </small>
            </div>
            <div className="destination-gallery-grid">
              {galleryLoading
                ? Array.from({ length: 6 }, (_, index) => (
                    <span
                      className="gallery-image-skeleton"
                      key={index}
                      aria-hidden="true"
                    />
                  ))
                : galleryImages.map((image, index) => (
                    <button
                      type="button"
                      key={image.url}
                      onClick={() => setActiveGalleryIndex(index)}
                      aria-label={`Open photo ${index + 1} of ${galleryImages.length}`}
                    >
                      <img src={image.url} alt={image.alt} />
                      <span>{String(index + 1).padStart(2, "0")}</span>
                    </button>
                  ))}
            </div>
          </section>
          <div className="destination-actions">
            <button
              className="primary-journey-action"
              type="button"
              onClick={() => {
                setAssistantOpen(false);
                setPlannerOpen(true);
              }}
            >
              Build my visit plan
              <span aria-hidden="true">→</span>
            </button>
            <button
              className="quiet-journey-action"
              type="button"
              onClick={() => router.push("/")}
            >
              Explore another country
            </button>
          </div>
        </div>

        <aside className="story-detail">
          <p>{destination.story}</p>
          <div className="story-facts">
            <span>
              <small>Best time</small>
              {destination.bestTime}
            </span>
            <span>
              <small>Suggested stay</small>
              {destination.duration}
            </span>
            <span>
              <small>Traveller rating</small>★ {destination.rating}
            </span>
          </div>
          <div className="activity-list">
            {destination.activities.map((activity, index) => (
              <span key={activity}>
                <i>0{index + 1}</i>
                {activity}
              </span>
            ))}
          </div>
        </aside>
      </section>

      <div className="destination-progress" aria-hidden="true">
        <span>Country</span>
        <i />
        <strong>Destination</strong>
        <i />
        <span>Visit plan</span>
      </div>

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
              <a
                href={galleryImages[activeGalleryIndex].source}
                target="_blank"
                rel="noreferrer"
              >
                Photo: {galleryImages[activeGalleryIndex].credit}
              </a>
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

      {assistantOpen ? (
        <aside
          className="location-assistant-panel"
          role="dialog"
          aria-label={`Ask YourTour about ${destination.name}`}
        >
          <header className="location-assistant-header">
            <span className="location-assistant-mark" aria-hidden="true">
              ✦
            </span>
            <div>
              <strong>YourTour AI</strong>
              <small>Ask about {destination.name}</small>
            </div>
            <button
              type="button"
              onClick={() => setAssistantOpen(false)}
              aria-label="Close YourTour AI"
            >
              ×
            </button>
          </header>

          <div className="location-assistant-grounding">
            <i aria-hidden="true" />
            Grounded in our curated destination guide
          </div>

          <div className="location-assistant-prompts" aria-label="Suggested questions">
            {[
              "What should I pack?",
              "How do I get there?",
              "Is it family-friendly?",
              "What should I budget?",
            ].map((prompt) => (
              <button
                type="button"
                key={prompt}
                disabled={assistantBusy}
                onClick={() => void askAssistant(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="location-assistant-messages" aria-live="polite">
            {assistantMessages.map((message) => (
              <article
                className={`location-assistant-message ${message.role}`}
                key={message.id}
              >
                <span>{message.content}</span>
                {message.role === "assistant" && message.mode ? (
                  <small>
                    {message.mode === "ai" ? "AI-assisted guide" : "Curated guide"}
                  </small>
                ) : null}
              </article>
            ))}
            {assistantBusy ? (
              <div className="location-assistant-thinking" aria-label="YourTour AI is thinking">
                <i />
                <i />
                <i />
              </div>
            ) : null}
          </div>

          {assistantError ? (
            <p className="location-assistant-error" role="alert">
              {assistantError}
            </p>
          ) : null}

          <form
            className="location-assistant-composer"
            onSubmit={(event) => {
              event.preventDefault();
              void askAssistant(assistantInput);
            }}
          >
            <textarea
              rows={1}
              maxLength={500}
              value={assistantInput}
              onChange={(event) => setAssistantInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void askAssistant(assistantInput);
                }
              }}
              placeholder={`Ask about ${destination.name}…`}
              aria-label={`Question about ${destination.name}`}
            />
            <button
              type="submit"
              disabled={assistantBusy || !assistantInput.trim()}
              aria-label="Send question"
            >
              ↑
            </button>
          </form>
          <p className="location-assistant-disclaimer">
            Planning guidance only. Verify live prices, rules and safety updates.
          </p>
        </aside>
      ) : null}

      <button
        className={`location-assistant-launcher ${assistantOpen ? "active" : ""}`}
        type="button"
        aria-expanded={assistantOpen}
        onClick={() => {
          setPlannerOpen(false);
          setAssistantOpen((current) => !current);
        }}
      >
        <span aria-hidden="true">✦</span>
        <i>
          Ask YourTour AI
          <small>{destination.name} guide</small>
        </i>
      </button>

      <div
        className={`planner-backdrop ${plannerOpen ? "visible" : ""}`}
        onClick={() => setPlannerOpen(false)}
        aria-hidden={!plannerOpen}
      />
      <aside
        className={`planner-drawer ${plannerOpen ? "visible" : ""}`}
        aria-hidden={!plannerOpen}
        aria-label="Vacation readiness and cost plan"
      >
        <div className="planner-drawer-topline">
          <span>Your visit plan · {destination.name}</span>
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
            <h2>Know what this trip could take.</h2>
            <p>
              Start with your route and travel style. We’ll turn them into an
              early budget, preparation list and arrival guide.
            </p>
          </div>

          <section className="planner-section">
            <div className="planner-section-title">
              <span>01</span>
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
                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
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
              <span>02</span>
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
              <span>03</span>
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
              <span>04</span>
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
              "Check passport validity and destination entry rules",
              "Compare travel insurance with medical and cancellation cover",
              `Plan for ${destination.bestTime} conditions and pack accordingly`,
              "Save bookings, contacts and key documents for offline access",
              "Confirm airport transfers and local transport before departure",
            ].map((item) => (
              <label key={item}>
                <input type="checkbox" />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          className={`continue-plan ${planSaved ? "saved" : ""}`}
          type="button"
          onClick={savePlan}
          aria-live="polite"
        >
          {planSaved ? "Planning snapshot saved" : "Save on this device"}
          <span aria-hidden="true">{planSaved ? "✓" : "→"}</span>
        </button>
      </aside>
    </main>
  );
}
