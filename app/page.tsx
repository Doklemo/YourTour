"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { activeFilterChips, defaultFilters, matchesFilters, SearchFilters } from "./components/SearchFilters";
import { DestinationStack } from "./components/DestinationStack";
import ExploreGlobe from "./components/ExploreGlobe";
import { useFavorites } from "./components/useFavorites";
import { ThemeSwitch } from "./components/ThemeSwitch";
import { TravelAssistant } from "./components/TravelAssistant";
import { useAssistantPage } from "./components/useAssistantPage";
import { BrandLogo } from "./components/BrandLogo";
import { deleteVisitPlan, useSavedPlans, type SavedPlan } from "./saved-plans";
import { countries, destinations, type Destination } from "./data";
import { destinationBadges } from "./destination-badges";
import "./home.css";

const countryNames = new Map(countries.map((country) => [country.id, country.name]));
const featuredIds = ["paris", "kyoto", "lekki", "fuji", "dolomites", "obudu"];
const featured = featuredIds.flatMap((id) => destinations.find((place) => place.id === id) ?? []);
const places = [...featured, ...destinations.filter((place) => !featuredIds.includes(place.id))];
const featuredImages: Record<string, string> = {
  paris: "/home/paris.png",
  kyoto: "/home/japan.png",
};
const locationEvent = "yourtour-location";

type Screen = "explore" | "plans" | "saved";
type IconName = "home" | "plans" | "heart" | "search" | "filter" | "save" | "arrow";

function Icon({ name }: { name: IconName }) {
  return <span className="home-icon" aria-hidden="true" style={{ "--icon": `url(/home/${name}.svg)` } as CSSProperties} />;
}

function subscribeToLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(locationEvent, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(locationEvent, callback);
  };
}

const emptyLocation = () => "";
const locationSearch = () => window.location.search;
function destinationLink(place: Destination) {
  return `/destinations/${place.id}?from=home`;
}

function formatPlanDate(value: string) {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" }).format(date)
    : "Date to be decided";
}

function DestinationEmptyState({ saved = false, onBrowse }: { saved?: boolean; onBrowse: () => void }) {
  return (
    <div className="plan-empty">
      <div className="plan-postcards" aria-hidden="true">
        <span className="postcard postcard-paris" />
        <span className="postcard postcard-coast" />
        <span className="postcard postcard-kyoto" />
        {saved ? <span className="postcard-heart"><Icon name="heart" /></span> : <span className="postcard-sticker">🧳</span>}
      </div>
      <h3>{saved ? "Save a place for later" : "Where will you go first?"}</h3>
      <p>{saved ? "Tap the heart on a destination to keep it here for your next trip." : "Pick a destination and build your first visit plan. Your saved trips will appear here."}</p>
      <button type="button" className="plan-empty-browse" onClick={onBrowse}>Browse destinations <Icon name="arrow" /></button>
    </div>
  );
}

function DestinationCard({ place, saved, onSave }: {
  place: Destination;
  saved: boolean;
  onSave: () => void;
}) {
  const isParis = place.id === "paris";
  const badges = destinationBadges(place);
  return (
    <article className="home-card">
      {/* Destination photos are supplied by both local files and destination data. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="home-card-photo" src={featuredImages[place.id] ?? place.image} alt="" loading={place.id === "paris" ? "eager" : "lazy"} />
      <div className="home-card-top">
        <div className="home-card-badges">
          {badges.map(badge => <span key={badge.label}>
            {badge.image ? <i aria-hidden="true" className={badge.label === "Architecture" ? "badge-tower" : undefined} style={{ backgroundImage: `url(${badge.image})` }} /> : <i aria-hidden="true">{badge.symbol}</i>}
            {badge.label}
          </span>)}
        </div>
        <button type="button" className="home-card-save" aria-pressed={saved} aria-label={`Save ${place.name}`} onClick={onSave}>
          <Icon name={saved ? "heart" : "save"} />
        </button>
      </div>
      <div className="home-card-copy">
        <p>{isParis ? place.name : place.region}, {countryNames.get(place.countryId)}</p>
        <h2>{isParis ? "Eiffel Tower" : place.name}</h2>
        <div className="home-card-facts">
          <span aria-label={`Rated ${place.rating} out of 5`}>{place.rating}</span>
          <span>{isParis ? "150 Reviews" : place.duration}</span>
        </div>
        <Link className="home-card-link" href={destinationLink(place)} aria-label={`See details for ${place.name}`}>
          See details <Icon name="arrow" />
        </Link>
      </div>
    </article>
  );
}

export default function Home() {
  const [activeScreen, setActiveScreen] = useState<Screen>("explore");
  const [query, setQuery] = useState("");
  const assistantLaunch = useRef<HTMLButtonElement>(null);
  const assistant = useAssistantPage(assistantLaunch);
  const [filters, setFilters] = useState(defaultFilters);
  const [browseAll, setBrowseAll] = useState(false);
  const filterButton = useRef<HTMLButtonElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const location = useSyncExternalStore(subscribeToLocation, locationSearch, emptyLocation);
  const { favorites, toggleFavorite } = useFavorites();
  const savedPlaces = places.filter(place => favorites.includes(place.id));
  const plans = useSavedPlans();
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const plansHeading = useRef<HTMLHeadingElement>(null);
  const [planToDelete, setPlanToDelete] = useState<SavedPlan>();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [planNotice, setPlanNotice] = useState("");

  const url = new URLSearchParams(location);
  const globe = url.get("view") === "globe" || url.has("country");
  const screen = url.get("tab") === "plans" ? "plans" : activeScreen;
  const term = query.trim().toLocaleLowerCase();
  const chips = activeFilterChips(filters);
  const filterCount = chips.length;
  const hasSearch = Boolean(term || filterCount || browseAll);
  const candidates = term ? places.filter(place => {
    const searchable = [place.name, place.region, countryNames.get(place.countryId), place.eyebrow,
      place.id === "paris" ? "Eiffel Tower" : "", ...place.activities].join(" ").toLocaleLowerCase();
    return searchable.includes(term);
  }) : places;
  const results = hasSearch ? candidates.filter(place => matchesFilters(place, filters, favorites)) : featured;

  function setScreen(next: Screen) {
    setActiveScreen(next === "plans" ? "explore" : next);
    if (next === "plans") url.set("tab", "plans");
    else url.delete("tab");
    const search = url.toString();
    const target = search ? "/?" + search : "/";
    if (target === window.location.pathname + window.location.search) return;
    window.history.replaceState(null, "", target);
    window.dispatchEvent(new Event(locationEvent));
  }

  function resetSearch() {
    setFiltersOpen(false);
    setQuery("");
    setFilters(defaultFilters);
    setBrowseAll(false);
    setFeaturedIndex(0);
    filterButton.current?.focus();
  }

  function selectView(nextGlobe: boolean) {
    setScreen("explore");
    setBrowseAll(false);
    if (nextGlobe !== globe) {
      window.history.replaceState(null, "", nextGlobe ? "/?view=globe" : "/");
      window.dispatchEvent(new Event(locationEvent));
    }
  }

  function requestDelete(plan: SavedPlan) {
    setPlanToDelete(plan);
    setDeleteError("");
    setPlanNotice("");
    deleteDialog.current?.showModal();
  }

  async function confirmDelete() {
    if (!planToDelete || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteVisitPlan(planToDelete.id);
      deleteDialog.current?.close();
      setPlanNotice(`Trip to ${planToDelete.destination} deleted.`);
      plansHeading.current?.focus();
    } catch {
      setDeleteError("This trip couldn’t be deleted. Try again.");
    } finally {
      setDeleting(false);
    }
  }

  function renderCard(place: Destination) {
    const saved = favorites.includes(place.id);
    return <DestinationCard key={place.id} place={place} saved={saved} onSave={() =>
      toggleFavorite(place.id)
    } />;
  }

  return (
    <>
    <main className="tour-home" hidden={assistant.open}>
      <div className="tour-home-shell">
        <header className="home-heading">
          <div className="home-heading-brand">
            <Link className="home-brand" href="/" aria-label="YourTour home" onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              selectView(false);
            }}>
              <BrandLogo />
            </Link>
            <ThemeSwitch />
          </div>
          {screen !== "saved" && <h1>Let’s plan your next adventures!</h1>}
        </header>

        {screen !== "saved" && (
          <>
            <div className="home-view-toggle" aria-label="Destination view">
              <button type="button" aria-pressed={screen === "explore" && !globe} onClick={() => selectView(false)}>Default view</button>
              <button type="button" aria-pressed={screen === "explore" && globe} onClick={() => selectView(true)}>Globe view</button>
            </div>

            {(!globe || screen === "plans") && (
              <div className="home-section-tabs" aria-label="Explore and plan">
                <button type="button" aria-pressed={screen === "explore"} onClick={() => setScreen("explore")}>Top Destinations</button>
                <button type="button" aria-pressed={screen === "plans"} onClick={() => setScreen("plans")}>My Plan</button>
              </div>
            )}
          </>
        )}

        {screen === "explore" && globe && <ExploreGlobe />}

        {screen === "explore" && !globe && (
          <section aria-label="Browse destinations">
            <div className="home-search" role="search">
              <Icon name="search" />
              <input type="search" aria-label="Search location" placeholder="Search location" value={query} onChange={(event) => setQuery(event.target.value)} />
              <button type="button" className="home-filter-button" ref={filterButton} aria-label={filterCount ? `Filters, ${filterCount} active` : "Filters"} aria-haspopup="dialog" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(true)}>
                <Icon name="filter" />
                {filterCount > 0 && <span className="filter-count">{filterCount}</span>}
              </button>
            </div>
            {hasSearch && (
              <div className="active-filter-chips" role="group" aria-label="Search and filter controls">
                {chips.map(({ key, label }) => (
                  <button key={key} type="button" aria-label={`Remove ${label} filter`} onClick={event => {
                    const button = event.currentTarget;
                    const next = button.nextElementSibling ?? button.previousElementSibling;
                    (filterCount > 1 && next instanceof HTMLButtonElement ? next : filterButton.current)?.focus();
                    setFilters(current => ({ ...current, [key]: defaultFilters[key] }));
                  }}>
                    {label}<span aria-hidden="true">×</span>
                  </button>
                ))}
                <button type="button" className="clear-active-filters" aria-label="Clear all search text and filters" onClick={resetSearch}>Clear all</button>
              </div>
            )}
            {filtersOpen && <SearchFilters applied={filters} candidates={candidates} favorites={favorites}
              onClearAll={resetSearch} onClose={() => setFiltersOpen(false)} onApply={next => {
                setFilters(next);
                setBrowseAll(true);
                setFiltersOpen(false);
              }} />}

            {hasSearch ? (
              <>
                <p className="home-result-count" role="status">{results.length ? `${results.length} ${results.length === 1 ? "destination" : "destinations"}` : "No destinations match your search."}</p>
                <div className="home-card-grid">{results.map(renderCard)}</div>
              </>
            ) : (
              <div className="home-discovery">
                <DestinationStack places={featured} index={featuredIndex} onSelect={setFeaturedIndex} renderCard={renderCard} />
              </div>
            )}
          </section>
        )}

        {screen === "plans" && (
          <section className="home-secondary">
            <h2 ref={plansHeading} tabIndex={-1}>My Plan</h2>
            <p role="status" className="home-plan-notice">{planNotice}</p>
            {plans.length ? (
              <ul className="home-plan-list">
                {plans.map((plan) => (
                  <li key={plan.id} className="home-plan">
                    <div>
                      <p className="home-plan-country">{plan.country}</p>
                      <h3>{plan.destination}</h3>
                      <p>{formatPlanDate(plan.startDate)} · {plan.days} {plan.days === 1 ? "day" : "days"}</p>
                      <p>{plan.city ? `From ${plan.city} · ` : ""}{plan.adults + plan.children} {plan.adults + plan.children === 1 ? "traveller" : "travellers"} · {plan.style}</p>
                    </div>
                    <div className="home-plan-actions">
                      <button type="button" className="home-plan-delete" aria-label={`Delete trip to ${plan.destination}, ${formatPlanDate(plan.startDate)}`} onClick={() => requestDelete(plan)}>Delete</button>
                      <Link
                        href={`/destinations/${encodeURIComponent(plan.destinationId)}?plan=${encodeURIComponent(plan.id)}`}
                        className="home-plan-edit"
                        aria-label={`Edit trip to ${plan.destination}, ${formatPlanDate(plan.startDate)}`}
                      >
                        Edit plan <Icon name="arrow" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <DestinationEmptyState onBrowse={() => selectView(false)} />
            )}
          </section>
        )}

        {screen === "saved" && (
          <section className="home-secondary">
            <h1 className="saved-title">Saved destinations</h1>
            {savedPlaces.length ? (
              <div className="home-card-grid">{savedPlaces.map(renderCard)}</div>
            ) : (
              <DestinationEmptyState saved onBrowse={() => selectView(false)} />
            )}
          </section>
        )}

      </div>

      <dialog ref={deleteDialog} className="home-delete-dialog" aria-labelledby="delete-trip-title" aria-describedby="delete-trip-description" onCancel={(event) => { if (deleting) event.preventDefault(); }}>
        <h2 id="delete-trip-title">Delete this trip?</h2>
        <p id="delete-trip-description">Your trip to <strong>{planToDelete?.destination}</strong>{planToDelete?.startDate ? ` (${formatPlanDate(planToDelete.startDate)})` : ""} will be removed from My Plan on this device.</p>
        {deleteError && <p className="home-plan-delete-error" role="alert">{deleteError}</p>}
        <div className="home-delete-actions">
          <button type="button" disabled={deleting} onClick={() => deleteDialog.current?.close()}>Cancel</button>
          <button type="button" className="home-delete-confirm" disabled={deleting} onClick={confirmDelete}>{deleting ? "Deleting…" : "Delete trip"}</button>
        </div>
      </dialog>

      <nav className="home-dock" aria-label="YourTour navigation">
        {([
          ["explore", "home", "Explore"],
          ["plans", "plans", "My Plan"],
          ["guide", "orb", "YourTour guide"],
          ["saved", "heart", "Saved destinations"],
        ] as const).map(([target, icon, label]) => (
          <button type="button" key={target} aria-label={label} aria-pressed={target === "guide" ? undefined : screen === target} ref={target === "guide" ? assistantLaunch : undefined} onClick={() => target === "guide" ? assistant.show() : setScreen(target)}>
            {icon === "orb" ? <span className="home-orb" aria-hidden="true" /> : <Icon name={icon} />}
          </button>
        ))}
      </nav>
    </main>
    <TravelAssistant open={assistant.open} onBack={assistant.back} />
    </>
  );
}
