"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { activeFilterChips, defaultFilters, matchesFilters, sortPlaces, SearchFilters } from "./components/SearchFilters";
import { DestinationStack } from "./components/DestinationStack";
import ExploreGlobe from "./components/ExploreGlobe";
import { useFavorites } from "./components/useFavorites";
import { ThemeSwitch } from "./components/ThemeSwitch";
import { TravelAssistant } from "./components/TravelAssistant";
import { useAssistantPage } from "./components/useAssistantPage";
import { BrandLogo } from "./components/BrandLogo";
import { deleteVisitPlan, localDate, TripConflict, useSavedPlans, type SavedPlan } from "./saved-plans";
import { countries, destinations, type Destination } from "./data";
import { destinationBadges } from "./destination-badges";
import { TripActions } from "./components/TripActions";
import "./home.css";

const countryNames = new Map(countries.map((country) => [country.id, country.name]));
const featuredIds = [
  "paris", "kyoto", "lekki", "fuji", "dolomites", "obudu",
  "santorini", "cape-town", "bali", "cappadocia", "rio-de-janeiro", "banff",
];
const featured = featuredIds.flatMap((id) => destinations.find((place) => place.id === id) ?? []);
const places = [...featured, ...destinations.filter((place) => !featuredIds.includes(place.id))];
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
const HomeAssistant = memo(TravelAssistant);

// Mount each batch as it approaches the viewport. Earlier batches stay mounted
// without re-rendering when the next one opens.
function CardBatch({ items, renderCard, offset = 0, returnTo }: {
  items: Destination[];
  renderCard: (place: Destination) => ReactNode;
  offset?: number;
  returnTo: number;
}) {
  const next = offset + 6;
  const [expanded, setExpanded] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  const showNext = expanded || returnTo >= next;
  useEffect(() => {
    if (!more.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setExpanded(true);
    }, { rootMargin: "500px" });
    observer.observe(more.current);
    return () => observer.disconnect();
  }, [showNext, items.length]);
  return <>
    {items.slice(offset, next).map(renderCard)}
    {next < items.length && (showNext
      ? <CardBatch items={items} renderCard={renderCard} offset={next} returnTo={returnTo} />
      : <button className="home-more" ref={more} type="button" onClick={() => setExpanded(true)}>Show more destinations</button>)}
  </>;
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

function DestinationCard({ place, saved, onSave, href }: {
  href: string;
  place: Destination;
  saved: boolean;
  onSave: () => void;
}) {
  const isParis = place.id === "paris";
  const badges = destinationBadges(place);
  return (
    <article className="home-card">
      <Image className="home-card-photo" src={place.image} alt=""
        fill sizes="(max-width: 600px) 90vw, (max-width: 1024px) 55vw, 580px"
        unoptimized={place.image.startsWith("/api/")} loading={place.id === "paris" ? "eager" : "lazy"}
        fetchPriority={place.id === "paris" ? "high" : "auto"} />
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
          <span>{place.duration}</span>
          <span>~₦{place.dailyCost.toLocaleString("en-NG")}/day</span>
        </div>
        <Link className="home-card-link" href={href} data-place={place.id} aria-label={`See details for ${place.name}`}>
          See details <Icon name="arrow" />
        </Link>
      </div>
    </article>
  );
}

export default function Home() {
  const assistantLaunch = useRef<HTMLButtonElement>(null);
  const assistant = useAssistantPage(assistantLaunch);
  const filterButton = useRef<HTMLButtonElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const location = useSyncExternalStore(subscribeToLocation, locationSearch, emptyLocation);
  const { favorites, toggleFavorite, favoriteError } = useFavorites();
  const { plans, storageError, partial } = useSavedPlans();
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const [period, setPeriod] = useState("All trips");
  const [planSort, setPlanSort] = useState("Recently saved");
  const today = localDate();
  const visiblePlans = plans.filter(plan => {
    if (period === "All trips") return true;
    if (!plan.startDate) return period === "Undated";
    const end = Date.parse(plan.startDate) + plan.days * 86400000;
    return period === (end <= Date.parse(today) ? "Past" : "Upcoming & active");
  });
  if (planSort === "Travel date") visiblePlans.sort((a, b) => (a.startDate || "z").localeCompare(b.startDate || "z"));
  if (planSort === "Lowest cost") visiblePlans.sort((a, b) => a.estimatedTotal - b.estimatedTotal);
  const plansHeading = useRef<HTMLHeadingElement>(null);
  const [planToDelete, setPlanToDelete] = useState<SavedPlan>();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [planNotice, setPlanNotice] = useState("");

  const url = new URLSearchParams(location);
  const globe = url.get("view") === "globe" || url.has("country");
  const tab = url.get("tab");
  const screen: Screen = tab === "plans" || tab === "saved" ? tab : "explore";
  const savedPlaces = screen === "saved" ? places.filter(place => favorites.includes(place.id)) : [];
  const returnTo = url.get("returnTo");
  const query = url.get("q") ?? "";
  const browseAll = url.has("all");
  const featuredIndex = Math.max(0, featured.findIndex(place => place.id === url.get("card")));
  const filters = {
    country: url.get("region") ?? "",
    budget: Number(url.get("budget")) || 0,
    saved: url.has("favorites"),
    month: url.get("month") ?? "",
    experience: url.get("experience") ?? "",
    length: url.get("length") ?? "",
    sort: url.get("sort") ?? "",
  };

  useEffect(() => {
    const place = new URLSearchParams(location).get("returnTo");
    if (!place) return;
    const frame = requestAnimationFrame(() => {
      const link = document.querySelector<HTMLElement>(`[data-place="${CSS.escape(place)}"]`);
      link?.scrollIntoView({ block: "center" });
      link?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [location]);
  const term = query.trim().toLocaleLowerCase();
  const chips = activeFilterChips(filters);
  const filterCount = chips.length;
  const hasSearch = Boolean(term || filterCount || browseAll);
  const searching = screen === "explore" && !globe && hasSearch;
  const candidates = searching && term ? places.filter(place => {
    const searchable = [place.name, place.region, countryNames.get(place.countryId), place.eyebrow, ...destinationBadges(place).map(b => b.label),
      place.id === "paris" ? "Eiffel Tower" : "", ...place.activities].join(" ").toLocaleLowerCase();
    return searchable.includes(term);
  }) : places;
  const results = searching ? sortPlaces(candidates.filter(place => matchesFilters(place, filters, favorites)), filters.sort) : featured;

  function updateLocation(changes: Record<string, string | number | boolean>) {
    const params = new URLSearchParams(window.location.search);
    params.delete("returnTo");
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, String(value));
      else params.delete(key);
    }
    window.history.replaceState(null, "", params.size ? "/?" + params : "/");
    window.dispatchEvent(new Event(locationEvent));
  }

  function setScreen(next: Screen) {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (next === screen) return;
    updateLocation({ tab: next === "explore" ? "" : next });
  }

  function setFilters(next: typeof defaultFilters) {
    updateLocation({ region: next.country, budget: next.budget, favorites: next.saved, experience: next.experience, month: next.month, length: next.length, sort: next.sort, all: true });
  }

  function resetSearch() {
    setFiltersOpen(false);
    updateLocation({ q: "", region: "", budget: 0, favorites: false, experience: "", month: "", length: "", sort: "", all: false, card: "" });
    filterButton.current?.focus();
  }

  function selectView(nextGlobe: boolean) {
    updateLocation({ tab: "", view: nextGlobe ? "globe" : "", country: "", destination: "" });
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
      await deleteVisitPlan(planToDelete);
      deleteDialog.current?.close();
      setPlanNotice(`Trip to ${planToDelete.destination} deleted.`);
      plansHeading.current?.focus();
    } catch (error) {
      setDeleteError(error instanceof TripConflict ? error.message : "This trip couldn’t be deleted. Try again.");
    } finally {
      setDeleting(false);
    }
  }

  function renderCard(place: Destination) {
    const saved = favorites.includes(place.id);
    const back = new URLSearchParams(location);
    back.set("returnTo", place.id);
    const href = `/destinations/${place.id}?from=home&back=${encodeURIComponent(back.toString())}`;
    return <DestinationCard href={href} key={place.id} place={place} saved={saved} onSave={() => toggleFavorite(place.id)} />;
  }

  return (
    <main>
    <div className="tour-home" hidden={assistant.open}>
      <div className="tour-home-shell">
        {favoriteError && <p className="storage-alert app-error" role="alert">{favoriteError}</p>}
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
          {screen === "explore" && <h1>Let’s plan your next adventures!</h1>}
        </header>

        {screen === "explore" && (
          <div className="home-view-toggle" role="group" aria-label="Destination view">
            <button type="button" aria-pressed={!globe} onClick={() => selectView(false)}>Default view</button>
            <button type="button" aria-pressed={globe} onClick={() => selectView(true)}>Globe view</button>
          </div>
        )}

        {screen === "explore" && globe && <ExploreGlobe />}

        {screen === "explore" && !globe && (
          <section aria-label="Browse destinations">
            <div className="home-search" role="search">
              <Icon name="search" />
              <input type="search" aria-label="Search location" placeholder="Search location" value={query} onChange={(event) => updateLocation({ q: event.target.value })} />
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
                    setFilters({ ...filters, [key]: defaultFilters[key] });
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
                setFiltersOpen(false);
              }} />}

            {hasSearch ? (
              <>
                <p className="home-result-count" role="status">{results.length ? `${results.length} ${results.length === 1 ? "destination" : "destinations"}` : "No destinations match your search."}</p>
                <div className="home-card-grid"><CardBatch key={location} items={results} renderCard={renderCard} returnTo={results.findIndex(p => p.id === returnTo)} /></div>
              </>
            ) : (
              <div className="home-discovery">
                <h2 className="home-stack-title">Top Destinations</h2>
                <DestinationStack places={featured} index={featuredIndex} onSelect={index => updateLocation({ card: featured[index].id })} renderCard={renderCard} />
              </div>
            )}
          </section>
        )}

        {screen === "plans" && storageError && <p className="app-error" role="alert">Couldn’t read saved trips. Check browser storage and reload.</p>}
        {screen === "plans" && !storageError && (
          <section className="home-secondary">
            <h1 ref={plansHeading} tabIndex={-1}>My Plan</h1>
            {partial && <p role="alert" className="app-error">Some trip records couldn’t be displayed. They’re still saved on this device.</p>}
            <p role="status" className="home-plan-notice">{planNotice}</p>
            {plans.length ? (
              <>
              <div className="plan-tools">
                <label className="filter-field">
                  Filter trips
                  <span className="filter-select">
                    <select aria-label="Filter trips" value={period} onChange={e => setPeriod(e.target.value)}>
                      {["All trips", "Upcoming & active", "Undated", "Past"].map(item => <option key={item}>{item}</option>)}
                    </select>
                  </span>
                </label>
                <label className="filter-field">
                  Sort trips
                  <span className="filter-select">
                    <select aria-label="Sort trips" value={planSort} onChange={e => setPlanSort(e.target.value)}>
                      {["Recently saved", "Travel date", "Lowest cost"].map(item => <option key={item}>{item}</option>)}
                    </select>
                  </span>
                </label>
              </div>
              {!visiblePlans.length && <p role="status">No trips in this group.</p>}
              <ul className="home-plan-list">
                {visiblePlans.map((plan) => {
                  const photo = destinations.find(place => place.id === plan.destinationId)?.image;
                  return (
                    <li key={plan.id} className="home-plan">
                      {photo && (
                        <div className="home-plan-photo">
                          <Image src={photo} alt="" fill sizes="(max-width: 600px) 90vw, 240px"
                            unoptimized={photo.startsWith("/api/")}
                            onError={event => { event.currentTarget.hidden = true; }} />
                        </div>
                      )}
                      <div className="home-plan-info">
                        <p className="home-plan-country">{plan.title && plan.destination + ", "}{plan.country}</p>
                        <div className="home-plan-title">
                          <h3>{plan.title || plan.destination}</h3>
                          <Link
                            href={`/destinations/${encodeURIComponent(plan.destinationId)}?plan=${encodeURIComponent(plan.id)}`}
                            className="home-plan-edit"
                            aria-label={`Edit trip to ${plan.destination}, ${formatPlanDate(plan.startDate)}`}
                          >
                            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m15 5 4 4M3 21l5-1L21 7a2.83 2.83 0 0 0-4-4L4 16Z" />
                            </svg>
                            Edit plan
                          </Link>
                        </div>
                        <p>{formatPlanDate(plan.startDate)} · {plan.days} {plan.days === 1 ? "day" : "days"}</p>
                        <p>{plan.city ? `From ${plan.city} · ` : ""}{plan.adults + plan.children} {plan.adults + plan.children === 1 ? "traveller" : "travellers"} · {plan.style}</p>
                      </div>
                      <button type="button" className="home-plan-delete" title="Delete trip" aria-label={`Delete trip to ${plan.destination}, ${formatPlanDate(plan.startDate)}`} onClick={() => requestDelete(plan)}>
                        <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M5 6l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7" />
                        </svg>
                      </button>
                      <TripActions plan={plan} />
                    </li>
                  );
                })}
              </ul>
              </>
            ) : partial ? (
              <button type="button" onClick={() => selectView(false)}>Explore destinations</button>
            ) : (
              <DestinationEmptyState onBrowse={() => selectView(false)} />
            )}
          </section>
        )}

        {screen === "saved" && (
          <section className="home-secondary">
            <h1 className="saved-title">Saved destinations</h1>
            {favoriteError && !savedPlaces.length ? null : savedPlaces.length ? (
              <div className="home-card-grid"><CardBatch items={savedPlaces} renderCard={renderCard} returnTo={savedPlaces.findIndex(p => p.id === returnTo)} /></div>
            ) : (
              <DestinationEmptyState saved onBrowse={() => selectView(false)} />
            )}
          </section>
        )}

      </div>

      <dialog ref={deleteDialog} className="home-delete-dialog" aria-labelledby="delete-trip-title" aria-describedby="delete-trip-description" onCancel={(event) => { if (deleting) event.preventDefault(); }}>
        <h2 id="delete-trip-title">Delete this trip?</h2>
        <p id="delete-trip-description">Your trip to <strong>{planToDelete?.title || planToDelete?.destination}</strong>{planToDelete?.startDate ? ` (${formatPlanDate(planToDelete.startDate)})` : ""} will be removed from My Plan on this device.</p>
        {deleteError && <p className="home-plan-delete-error app-error" role="alert">{deleteError}</p>}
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
          <button type="button" key={target} title={label} aria-label={label} aria-pressed={target === "guide" ? undefined : screen === target} ref={target === "guide" ? assistantLaunch : undefined} onClick={() => target === "guide" ? assistant.show() : setScreen(target)}>
            {icon === "orb" ? <span className="home-orb" aria-hidden="true" /> : <Icon name={icon} />}
          </button>
        ))}
      </nav>
    </div>
    <HomeAssistant open={assistant.open} onBack={assistant.back} />
    </main>
  );
}
