"use client";

import { MobileGlobe, type CountryFeature } from "./MobileGlobe";
import { loadBorders } from "./globeAssets";
import Image from "next/image";
import { AppLink as Link, navigate } from "../navigation";
import "./ExploreGlobe.css";
import dynamic from "next/dynamic";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type Ref,
} from "react";
import type { GlobeMethods, GlobeProps } from "react-globe.gl";
import {
  countries,
  countriesByIso,
  type Country,
} from "../data";

type GlobeWithRefProps = GlobeProps & {
  ref?: Ref<GlobeMethods | undefined>;
};

const Globe = dynamic<GlobeWithRefProps>(
  // The package types only list object refs. React also supports callback refs here.
  () => import("react-globe.gl").then((module) => module.default as ComponentType<GlobeWithRefProps>),
  {
    ssr: false,
  },
);

class GlobeErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const featuredCountries = countries.filter(country =>
  ["france", "nigeria", "kenya", "south-africa", "japan", "canada", "mexico", "brazil", "thailand", "australia"].includes(country.id),
);

export default function ExploreGlobe() {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const [returnSearch, setReturnSearch] = useState("");
  const browserRef = useRef<HTMLDialogElement>(null);
  const browseButton = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const countryPanel = useRef<HTMLDialogElement>(null);
  const [boundaryAttempt, setBoundaryAttempt] = useState(0);
  const [boundaryFailed, setBoundaryFailed] = useState(false);
  const [features, setFeatures] = useState<CountryFeature[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [returningDestinationId, setReturningDestinationId] = useState<
    string | null
  >(null);
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0, mobile: false });
  const [ready, setReady] = useState(false);

  const mobileReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    let active = true;
    loadBorders()
      .then(features => {
        if (active) setFeatures(features);
      })
      .catch(() => {
        if (active) setBoundaryFailed(true);
      });
    return () => {
      active = false;
    };
  }, [boundaryAttempt]);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const countryId = search.get("country");
    const destinationId = search.get("destination");
    const country = countries.find((item) => item.id === countryId);

    search.delete("view");
    search.delete("country");
    search.delete("destination");
    const frame = window.requestAnimationFrame(() => {
      setReturnSearch(search.toString());
      if (!country) return;
      setSelectedCountry(country);
      setReturningDestinationId(destinationId);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;

    const mobile = window.matchMedia("(max-width: 799px)");
    const updateSize = () => {
      const rect = element.getBoundingClientRect();
      setSize({
        mobile: mobile.matches,
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height)),
      });
    };

    const observer = new ResizeObserver(updateSize);
    observer.observe(element);
    mobile.addEventListener("change", updateSize);
    updateSize();
    return () => {
      mobile.removeEventListener("change", updateSize);
      observer.disconnect();
    };
  }, []);

  const attachGlobe = useCallback((instance: GlobeMethods | null | undefined) => {
    globeRef.current = instance ?? undefined;
    if (!instance) return;
    const frame = window.requestAnimationFrame(() => setReady(true));
    return () => {
      window.cancelAnimationFrame(frame);
      globeRef.current = undefined;
    };
  }, []);

  useEffect(() => {
    const instance = globeRef.current;
    if (!ready || !instance) return;
    const controls = instance.controls();
    controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    controls.autoRotateSpeed = 0.28;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 130;
    controls.maxDistance = 420;
    instance.pointOfView({ lat: 12, lng: 4, altitude: 1.8 }, 0);
  }, [ready, size.mobile]);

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
  }, [ready, selectedCountry, size.mobile]);

  useEffect(() => {
    if (!selectedCountry || !returningDestinationId) return;
    const frame = window.requestAnimationFrame(() => {
      const list = document.querySelector<HTMLElement>(".map-places");
      const card = list?.querySelector<HTMLElement>(`[data-destination="${CSS.escape(returningDestinationId)}"]`);
      if (card && countryPanel.current?.matches(":modal")) {
        card.scrollIntoView({ block: "nearest" });
      } else if (list && card) {
        list.scrollTop = card.offsetTop;
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [returningDestinationId, selectedCountry]);

  const openCountry = useCallback((country: Country) => {
    browserRef.current?.close();
    setNotice(null);
    setSelectedCountry(country);
    setReturningDestinationId(null);
    const params = new URLSearchParams(returnSearch);
    params.set("country", country.id);
    navigate("/?" + params, { replace: true });
  }, [returnSearch]);

  const selectCountry = useCallback((feature: CountryFeature) => {
    const country = countriesByIso.get(feature.properties.ADM0_A3);
    if (country) {
      openCountry(country);
      return;
    }
    setNotice(`${feature.properties.ADMIN} is coming soon. Countries glowing teal are ready to explore.`);
  }, [openCountry]);

  const closeCountry = useCallback(() => {
    countryPanel.current?.close();
    browseButton.current?.focus({ preventScroll: true });
    setSelectedCountry(null);
    setReturningDestinationId(null);
    const params = new URLSearchParams(returnSearch);
    params.set("view", "globe");
    navigate("/?" + params, { replace: true });
    const instance = globeRef.current;
    if (instance) {
      instance.pointOfView({ altitude: 1.8 }, 700);
      instance.controls().autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
  }, [returnSearch]);

  useEffect(() => {
    if (!selectedCountry) return;
    const panel = countryPanel.current;
    if (!panel) return;
    const mobile = window.matchMedia("(max-width: 799px)");
    const updatePanel = () => {
      panel.close();
      if (mobile.matches) panel.showModal();
      else panel.show();
    };
    updatePanel();
    mobile.addEventListener("change", updatePanel);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !mobile.matches && !browserRef.current?.open) closeCountry();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      mobile.removeEventListener("change", updatePanel);
      window.removeEventListener("keydown", handleKeyDown);
      panel.close();
    };
  }, [selectedCountry, closeCountry]);

  return (
    <section aria-label="Interactive globe" className={`map-explorer ${selectedCountry ? "country-open" : ""}`}>
      <div className="map-overview">
        <div className="map-stage" ref={stageRef} tabIndex={-1}>
          <GlobeErrorBoundary fallback={<div className="map-preview" role="img" aria-label="World globe preview" />}>
            <div className={`globe-loader ${ready ? "hidden" : ""}`} role="status" aria-hidden={ready}>
              <span />
              Bringing Earth into view
            </div>
            {size.mobile ? (
              <MobileGlobe features={features} labels={featuredCountries} selected={selectedCountry} boundaryFailed={boundaryFailed}
                select={selectCountry} open={openCountry} onReady={mobileReady} />
            ) : size.width > 0 && <Globe
              ref={attachGlobe}
              width={size.width}
              height={size.height}
              waitForGlobeReady={false}
              globeImageUrl="/globe/earth-blue-marble.jpg"
              bumpImageUrl="/globe/earth-topology.png"
              backgroundColor="rgba(4, 14, 23, 0)"
              showAtmosphere
              atmosphereColor="#b7e3e5"
              atmosphereAltitude={0.12}
              globeCurvatureResolution={3}
              labelsData={selectedCountry ? [selectedCountry] : featuredCountries}
              labelLat="latitude"
              labelLng="longitude"
              labelText="name"
              labelSize={selectedCountry ? 2 : 1.45}
              labelAltitude={0.035}
              labelDotRadius={0.8}
              labelColor={() => "#ffffff"}
              onLabelClick={country => openCountry(country as Country)}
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
                    (!iso || !countriesByIso.has(iso)) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
                  pointerObject.type === "label" ||
                  pointerObject.type === "polygon" &&
                  !!pointerObject.data &&
                  countriesByIso.has(pointerObject.data.properties.ADM0_A3)
                );
              }}
            />}
          </GlobeErrorBoundary>
        </div>
        {ready && (
          <div className="map-caption">
            <strong>Swipe to explore</strong>
            <span>Select a highlighted country to learn more</span>
          </div>
        )}
        <button className="map-browse" ref={browseButton} type="button"
          onClick={() => browserRef.current?.showModal()}>Browse countries</button>
        <dialog className="country-browser" ref={browserRef} aria-labelledby="browse-title">
          <header>
            <h2 id="browse-title">Browse countries</h2>
            <button type="button" aria-label="Close country list" onClick={() => browserRef.current?.close()}>×</button>
          </header>
          {[...countries].sort((a, b) => a.name.localeCompare(b.name)).map(country => (
            <button key={country.id} type="button" onClick={() => openCountry(country)}>{country.name}</button>
          ))}
        </dialog>
        {boundaryFailed && (
          <div className="app-error" role="alert">
            Country outlines couldn’t load. You can still browse countries.
            <button type="button" onClick={() => {
              setBoundaryFailed(false);
              setBoundaryAttempt(attempt => attempt + 1);
            }}>Retry</button>
          </div>
        )}
        {notice && <p className="map-notice" role="status">{notice}</p>}
      </div>
      {selectedCountry && <dialog ref={countryPanel} onCancel={closeCountry} className="map-country" aria-label={`Destinations in ${selectedCountry.name}`}>
        <header><h2>{selectedCountry.name}</h2>
          <button type="button" onClick={closeCountry} aria-label="Close country destinations">×</button></header>
        <p>{selectedCountry.tagline}</p>
        <dl>{[
          ["Language", selectedCountry.language],
          ["Currency", selectedCountry.currency.match(/\(([^)]+)\)/)?.[1] ?? selectedCountry.currency],
          ["Gateway", selectedCountry.mainAirport.split(" or ")[0]],
        ].map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
        <h3>Destinations <span>{selectedCountry.destinations.length}</span></h3>
        <div key={selectedCountry.id} className="map-places">
          {selectedCountry.destinations.map(place => <Link key={place.id} className="map-place"
            href={`/destinations/${place.id}?from=${selectedCountry.id}&back=${encodeURIComponent(returnSearch)}`} data-destination={place.id}
            aria-current={place.id === returningDestinationId ? "true" : undefined}>
            <Image src={place.image} width={60} height={56} loading="lazy" unoptimized alt="" />
            <span><strong>{place.name}</strong><small>{place.duration}</small>
              {place.id === returningDestinationId && <small>Last viewed</small>}</span>
            <span aria-hidden="true">›</span>
          </Link>)}
        </div>
      </dialog>}
    </section>
  );
}
