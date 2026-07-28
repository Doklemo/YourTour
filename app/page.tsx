"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GlobeMethods, GlobeProps } from "react-globe.gl";
import {
  countries,
  countriesByIso,
  destinations,
  type Country,
} from "./data";

const Globe = dynamic<GlobeProps>(() => import("react-globe.gl"), {
  ssr: false,
});

const backdropDestinations = [
  destinations.find((item) => item.id === "barcelona"),
  destinations.find((item) => item.id === "cairo-giza"),
  destinations.find((item) => item.id === "bali"),
  destinations.find((item) => item.id === "sydney"),
  destinations.find((item) => item.id === "obudu"),
  destinations.find((item) => item.id === "mexico-city"),
].filter(Boolean);

type CountryFeature = {
  properties: {
    ADMIN: string;
    ADM0_A3: string;
    ISO_A2: string;
    CONTINENT: string;
  };
  geometry: {
    type: string;
    coordinates: unknown;
  };
};

export default function Home() {
  const router = useRouter();
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const stageRef = useRef<HTMLDivElement>(null);
  const [features, setFeatures] = useState<CountryFeature[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [returningDestinationId, setReturningDestinationId] = useState<
    string | null
  >(null);
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [size, setSize] = useState({ width: 900, height: 760 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/globe/countries.geojson")
      .then((response) => response.json())
      .then((data) => {
        if (active) setFeatures(data.features);
      })
      .catch(() => {
        if (active) setNotice("Country boundaries could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const countryId = search.get("country");
    const destinationId = search.get("destination");
    const country = countries.find((item) => item.id === countryId);

    if (country) {
      setSelectedCountry(country);
      setReturningDestinationId(destinationId);
    }
  }, []);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;

    const updateSize = () => {
      const rect = element.getBoundingClientRect();
      setSize({
        width: Math.max(320, Math.round(rect.width)),
        height: Math.max(480, Math.round(rect.height)),
      });
    };

    const observer = new ResizeObserver(updateSize);
    observer.observe(element);
    updateSize();
    return () => observer.disconnect();
  }, []);

  const onGlobeReady = useCallback(() => {
    const instance = globeRef.current;
    if (!instance) return;
    const controls = instance.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.28;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 130;
    controls.maxDistance = 420;
    instance.pointOfView({ lat: 12, lng: 4, altitude: 2.15 }, 0);
    setReady(true);
  }, []);

  useEffect(() => {
    const instance = globeRef.current;
    if (!ready || !selectedCountry || !instance) return;

    instance.controls().autoRotate = false;
    instance.pointOfView(
      {
        lat: selectedCountry.latitude,
        lng: selectedCountry.longitude,
        altitude: 1.62,
      },
      950,
    );
  }, [ready, selectedCountry]);

  useEffect(() => {
    if (!selectedCountry || !returningDestinationId) return;
    const frame = window.requestAnimationFrame(() => {
      const page = document.querySelector<HTMLElement>(".globe-page");
      const scroller = document.querySelector<HTMLElement>(
        ".drawer-destinations",
      );
      const card = document.querySelector<HTMLElement>(
        `[data-destination="${returningDestinationId}"]`,
      );

      if (page) page.scrollLeft = 0;
      if (
        card &&
        scroller &&
        window.matchMedia("(max-width: 700px)").matches
      ) {
        scroller.scrollTo({
          left: Math.max(0, card.offsetLeft - 16),
          behavior: "smooth",
        });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [returningDestinationId, selectedCountry]);

  const selectCountry = useCallback((feature: CountryFeature) => {
    const country = countriesByIso.get(feature.properties.ADM0_A3);

    if (!country) {
      setNotice(
        `${feature.properties.ADMIN} is mapped, but its travel collection is still being curated. Try Nigeria, Italy or Japan.`,
      );
      window.setTimeout(() => setNotice(null), 4200);
      return;
    }

    setNotice(null);
    setSelectedCountry(country);
    setReturningDestinationId(null);
    window.history.replaceState(
      window.history.state,
      "",
      `/?country=${country.id}`,
    );
  }, []);

  const closeCountry = () => {
    setSelectedCountry(null);
    setReturningDestinationId(null);
    window.history.replaceState(window.history.state, "", "/");
    const instance = globeRef.current;
    if (instance) {
      instance.pointOfView({ altitude: 2.15 }, 700);
      window.setTimeout(() => {
        instance.controls().autoRotate = true;
      }, 700);
    }
  };

  useEffect(() => {
    if (!selectedCountry) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCountry();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCountry]);

  return (
    <main className={`globe-page ${selectedCountry ? "country-open" : ""}`}>
      <div className="travel-backdrop" aria-hidden="true">
        {backdropDestinations.map((destination, index) =>
          destination ? (
            <span className="backdrop-location-card" key={destination.id}>
              <img src={destination.image} alt="" />
              <i>0{index + 1}</i>
            </span>
          ) : null,
        )}
        <span className="backdrop-wash" />
      </div>

      <header className="globe-header">
        <a className="globe-brand" href="/" aria-label="YourTour home">
          <img
            className="brand-logo-image"
            src="/brand/yourtour-logo.png"
            alt="YourTour"
          />
        </a>
        <div className="pilot-status">
          <span />
          {countries.length} country collections live
        </div>
      </header>

      <div className="globe-stage" ref={stageRef}>
        <div className={`globe-loader ${ready ? "hidden" : ""}`} aria-live="polite">
          <span />
          Bringing Earth into view
        </div>
        <Globe
          ref={globeRef}
          width={size.width}
          height={size.height}
          globeImageUrl="/globe/earth-blue-marble.jpg"
          bumpImageUrl="/globe/earth-topology.png"
          backgroundColor="rgba(4, 14, 23, 0)"
          showAtmosphere
          atmosphereColor="#b7e3e5"
          atmosphereAltitude={0.12}
          globeCurvatureResolution={3}
          polygonsData={features}
          polygonLabel={(polygon) => {
            const feature = polygon as CountryFeature;
            const isLive = countriesByIso.has(feature.properties.ADM0_A3);
            return `${feature.properties.ADMIN}${isLive ? " · Explore" : ""}`;
          }}
          polygonCapColor={(polygon) => {
            const iso = (polygon as CountryFeature).properties.ADM0_A3;
            if (selectedCountry?.isoA3 === iso) return "rgba(255, 95, 122, .42)";
            if (hoveredIso === iso) return "rgba(103, 215, 255, .24)";
            return "rgba(255, 255, 255, .006)";
          }}
          polygonSideColor={() => "rgba(38, 103, 151, .08)"}
          polygonStrokeColor={(polygon) => {
            const iso = (polygon as CountryFeature).properties.ADM0_A3;
            return countriesByIso.has(iso)
              ? "rgba(121, 231, 255, .82)"
              : "rgba(205, 235, 255, .32)";
          }}
          polygonAltitude={(polygon) => {
            const iso = (polygon as CountryFeature).properties.ADM0_A3;
            if (selectedCountry?.isoA3 === iso) return 0.016;
            if (hoveredIso === iso) return 0.01;
            return 0.003;
          }}
          polygonTransitionDuration={280}
          onPolygonHover={(polygon) => {
            setHoveredIso(
              polygon
                ? (polygon as CountryFeature).properties.ADM0_A3
                : null,
            );
          }}
          onPolygonClick={(polygon) =>
            selectCountry(polygon as CountryFeature)
          }
          showPointerCursor={(objectType) => objectType === "polygon"}
          onGlobeReady={onGlobeReady}
        />
      </div>

      <div className="globe-instruction" aria-hidden="true">
        <span className="mouse-shape">
          <i />
        </span>
        <span>
          <strong>Drag to explore</strong>
          Hover to identify · Click a country
        </span>
      </div>

      {notice ? (
        <div className="globe-notice" role="status">
          {notice}
        </div>
      ) : null}

      <aside
        className={`country-drawer ${selectedCountry ? "visible" : ""}`}
        aria-hidden={!selectedCountry}
        aria-label={
          selectedCountry
            ? `Destinations in ${selectedCountry.name}`
            : "Country destinations"
        }
      >
        {selectedCountry ? (
          <>
            <div className="drawer-topline">
              <span>{selectedCountry.code}</span>
              <button
                type="button"
                onClick={closeCountry}
                aria-label="Close country destinations"
              >
                ×
              </button>
            </div>
            <div className="drawer-heading">
              <span>
                {returningDestinationId
                  ? "Continue exploring"
                  : "Explore"}
              </span>
              <h1>{selectedCountry.name}</h1>
              <p>{selectedCountry.tagline}</p>
            </div>
            <div className="drawer-country-facts" aria-label="Country essentials">
              <span>
                <small>Language</small>
                {selectedCountry.language}
              </span>
              <span>
                <small>Currency</small>
                {selectedCountry.currency.match(/\(([^)]+)\)/)?.[1] ??
                  selectedCountry.currency}
              </span>
              <span>
                <small>Gateway</small>
                {selectedCountry.mainAirport.split(" or ")[0]}
              </span>
            </div>
            <div className="drawer-destinations">
              {selectedCountry.destinations.map((destination, index) => (
                <button
                  className={`drawer-card ${
                    returningDestinationId === destination.id
                      ? "last-viewed"
                      : ""
                  }`}
                  key={destination.id}
                  type="button"
                  data-destination={destination.id}
                  aria-current={
                    returningDestinationId === destination.id
                      ? "true"
                      : undefined
                  }
                  onClick={() =>
                    router.push(
                      `/destinations/${destination.id}?from=${selectedCountry.id}`,
                    )
                  }
                >
                  <img src={destination.image} alt="" />
                  <span className="drawer-card-scrim" />
                  <span className="drawer-card-index">0{index + 1}</span>
                  <span className="drawer-card-copy">
                    <small>{destination.eyebrow}</small>
                    <strong>{destination.name}</strong>
                    <em>
                      {destination.region} · {destination.duration} · ★{" "}
                      {destination.rating}
                    </em>
                  </span>
                  {returningDestinationId === destination.id ? (
                    <span className="last-viewed-label">Last viewed</span>
                  ) : null}
                  <span className="drawer-card-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              ))}
            </div>
            <div className="drawer-footnote">
              <span>{selectedCountry.destinations.length} places curated</span>
              <span>More coming soon</span>
            </div>
          </>
        ) : null}
      </aside>
    </main>
  );
}
