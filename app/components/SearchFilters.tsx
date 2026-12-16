import { useLayoutEffect, useRef, useState } from "react";
import { countries, destinations, type Destination } from "../data";
import { destinationBadges } from "../destination-badges";
import "./SearchFilters.css";

export const defaultFilters = { country: "", budget: 0, saved: false, experience: "", month: "", length: "", sort: "" };
export type Filters = typeof defaultFilters;

const experiences = [...new Set(destinations.flatMap(place => destinationBadges(place).map(b => b.label)))].sort();
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function inSeason(place: Destination, month: string) {
  const [start, end] = place.bestTime.split(" — ").map(label => months.indexOf(label));
  const selected = months.indexOf(month);
  if (start < 0 || !(end >= 0) || selected < 0) return false;
  return start <= end ? selected >= start && selected <= end : selected >= start || selected <= end;
}

const lengths = ["1–3 days", "4–7 days", "8+ days"];
const sorts = ["Lowest daily cost", "Highest daily cost", "Shortest stay", "Name A–Z"];

function minimumDays(place: Destination) {
  return Number(place.duration.match(/\d+/)?.[0] ?? 1);
}

export function sortPlaces(places: Destination[], sort: string) {
  if (sort === sorts[0]) return places.sort((a, b) => a.dailyCost - b.dailyCost);
  if (sort === sorts[1]) return places.sort((a, b) => b.dailyCost - a.dailyCost);
  if (sort === sorts[2]) return places.sort((a, b) => minimumDays(a) - minimumDays(b));
  if (sort === sorts[3]) return places.sort((a, b) => a.name.localeCompare(b.name));
  return places;
}

export function matchesFilters(place: Destination, filters: Filters, favorites: string[]) {
  const days = minimumDays(place);
  const length = lengths[days <= 3 ? 0 : days <= 7 ? 1 : 2];
  return (!filters.month || inSeason(place, filters.month))
    && (!filters.length || filters.length === length)
    && (!filters.experience || destinationBadges(place).some(b => b.label === filters.experience))
    && (!filters.country || place.countryId === filters.country)
    && (!filters.budget || place.dailyCost <= filters.budget)
    && (!filters.saved || favorites.includes(place.id));
}

const sortedCountries = [...countries].sort((a, b) => a.name.localeCompare(b.name));
const step = 10000;
const ceiling = Math.ceil(Math.max(...destinations.map(place => place.dailyCost)) / step) * step;
const money = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

export function activeFilterChips(filters: Filters) {
  const chips: { key: keyof Filters; label: string }[] = [];
  if (filters.country) chips.push({ key: "country", label: sortedCountries.find(c => c.id === filters.country)?.name ?? filters.country });
  if (filters.budget) chips.push({ key: "budget", label: `Up to ${money.format(filters.budget)}/day` });
  if (filters.saved) chips.push({ key: "saved", label: "Saved only" });
  for (const key of ["experience", "month", "length", "sort"] as const) {
    if (filters[key]) chips.push({ key, label: filters[key] });
  }
  return chips;
}

export function SearchFilters({ applied, candidates, favorites, onApply, onClose, onClearAll }: {
  applied: Filters;
  candidates: Destination[];
  favorites: string[];
  onApply: (filters: Filters) => void;
  onClose: () => void;
  onClearAll: () => void;
}) {
  const [draft, setDraft] = useState(applied);
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);
  const bins = Array.from({ length: 28 }, () => 0);
  const scope = { ...draft, budget: 0 };
  for (const place of candidates.filter(place => matchesFilters(place, scope, favorites))) {
    bins[Math.min(27, Math.floor(place.dailyCost / ceiling * 28))]++;
  }
  const maxBin = Math.max(1, ...bins);
  const count = candidates.filter(place => matchesFilters(place, draft, favorites)).length;
  return (
    <dialog ref={dialog} className="search-filters" aria-labelledby="filter-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="filter-panel">
        <header><button type="button" aria-label="Close filters" onClick={onClose}>×</button><h2 id="filter-title">Filters</h2></header>
        <div className="filter-body">
          <div className="filter-fields">
            {([
              ["country", "Country", sortedCountries, "All countries"],
              ["experience", "Experience", experiences, "All experiences"],
              ["month", "Best time to visit", months, "Any month"],
              ["length", "Minimum suggested stay", lengths, "Any duration"],
              ["sort", "Sort by", sorts, "Recommended"],
            ] as const).map(([key, label, options, placeholder]) => (
              <label key={key} className="filter-field">
                {label}
                <span className="filter-select">
                  <select id={"filter-" + key} value={draft[key]}
                    onChange={event => setDraft({ ...draft, [key]: event.target.value })}>
                    <option value="">{placeholder}</option>
                    {options.map(option => {
                      const value = typeof option === "string" ? option : option.id;
                      return <option key={value} value={value}>{typeof option === "string" ? option : option.name}</option>;
                    })}
                  </select>
                </span>
              </label>
            ))}
          </div>
          <section>
            <h3><label htmlFor="filter-budget">Daily budget</label></h3>
            <p>Estimated daily spending per person, excluding return travel. Some places use country averages.</p>
            <div className="budget-chart" aria-hidden="true">{bins.map((n, i) =>
              <i key={i} data-muted={draft.budget > 0 && i / bins.length * ceiling > draft.budget}
                style={{ height: Math.max(5, n / maxBin * 100) + "%" }} />)}</div>
            <input type="range" id="filter-budget" min={step} max={ceiling} step={step} value={draft.budget || ceiling}
              aria-valuetext={draft.budget ? money.format(draft.budget) : "No maximum"}
              onChange={e => setDraft({ ...draft, budget: +e.target.value === ceiling ? 0 : +e.target.value })} />
            <div className="budget-value"><span>Maximum per day</span><strong>{draft.budget ? money.format(draft.budget) : "Any budget"}</strong></div>
          </section>
          <section><label className="filter-saved">Saved destinations only
            <input type="checkbox" role="switch" checked={draft.saved} onChange={e => setDraft({ ...draft, saved: e.target.checked })} />
          </label></section>
        </div>
        <footer><button className="filter-clear" type="button" onClick={onClearAll}>Clear all</button>
          <button type="button" className="filter-apply" disabled={!count} onClick={() => onApply(draft)}>
            <span aria-live="polite">{count ? `Show ${count} destination${count === 1 ? "" : "s"}` : "No matches"}</span>
          </button></footer>
      </div>
    </dialog>
  );
}
