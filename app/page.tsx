"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import type { GlobeMethods, GlobeProps } from "react-globe.gl";
import {
  countries,
  countriesByIso,
  destinations,
  type Country,
} from "./data";

type GlobeWithRefProps = GlobeProps & {
  ref?: MutableRefObject<GlobeMethods | undefined>;
};

const Globe = dynamic<GlobeWithRefProps>(
  () => import("react-globe.gl").then((module) => module.default),
  {
    ssr: false,
  },
);

const backdropDestinations = [
  destinations.find((item) => item.id === "lisbon"),
  destinations.find((item) => item.id === "cappadocia"),
  destinations.find((item) => item.id === "serengeti"),
  destinations.find((item) => item.id === "seoul"),
  destinations.find((item) => item.id === "queenstown"),
  destinations.find((item) => item.id === "obudu"),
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
        `${feature.properties.ADMIN} is coming soon. Countries glowing teal are ready to explore.`,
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
          <span className="pilot-status-dot" />
          <span className="pilot-status-full">
            {countries.length} country collections live
          </span>
          <span className="pilot-status-compact">
            {countries.length} live
          </span>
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
            return `
              <div class="globe-tooltip ${isLive ? "live" : "soon"}">
                <span class="globe-tooltip-dot"></span>
                <span>
                  <small>${isLive ? "Available now" : "Coming soon"}</small>
                  <strong>${feature.properties.ADMIN}</strong>
                  <em>${isLive ? "Click to explore" : "Collection in progress"}</em>
                </span>
              </div>
            `;
          }}
          polygonCapColor={(polygon) => {
            const iso = (polygon as CountryFeature).properties.ADM0_A3;
            const isLive = countriesByIso.has(iso);
            if (selectedCountry?.isoA3 === iso) return "rgba(255, 95, 122, .52)";
            if (hoveredIso === iso && isLive) return "rgba(73, 235, 215, .5)";
            if (hoveredIso === iso) return "rgba(150, 158, 166, .22)";
            return isLive
              ? "rgba(45, 196, 190, .24)"
              : "rgba(103, 111, 119, .15)";
          }}
          polygonSideColor={(polygon) =>
            countriesByIso.has(
              (polygon as CountryFeature).properties.ADM0_A3,
            )
              ? "rgba(30, 184, 178, .16)"
              : "rgba(72, 78, 84, .08)"
          }
          polygonStrokeColor={(polygon) => {
            const iso = (polygon as CountryFeature).properties.ADM0_A3;
            return countriesByIso.has(iso)
              ? "rgba(112, 247, 225, .92)"
              : "rgba(172, 179, 184, .22)";
          }}
          polygonAltitude={(polygon) => {
            const iso = (polygon as CountryFeature).properties.ADM0_A3;
            const isLive = countriesByIso.has(iso);
            if (selectedCountry?.isoA3 === iso) return 0.022;
            if (hoveredIso === iso && isLive) return 0.018;
            if (hoveredIso === iso) return 0.004;
            return isLive ? 0.007 : 0.002;
          }}
          polygonsTransitionDuration={280}
          onPolygonHover={(polygon) => {
            const iso = polygon
              ? (polygon as CountryFeature).properties.ADM0_A3
              : null;
            setHoveredIso(iso);
            const instance = globeRef.current;
            if (instance && !selectedCountry) {
              instance.controls().autoRotate =
                !iso || !countriesByIso.has(iso);
            }
          }}
          onPolygonClick={(polygon) =>
            selectCountry(polygon as CountryFeature)
          }
          showPointerCursor={(object) => {
            const pointerObject = object as {
              type?: string;
              data?: CountryFeature;
            };
            return (
              pointerObject.type === "polygon" &&
              !!pointerObject.data &&
              countriesByIso.has(pointerObject.data.properties.ADM0_A3)
            );
          }}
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

      <div className="globe-legend" aria-label="Map availability">
        <span><i className="live" />Available to explore</span>
        <span><i />Coming soon</span>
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
