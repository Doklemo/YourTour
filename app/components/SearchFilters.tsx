import { useEffect, useRef, useState } from "react";
import { countries, destinations, type Destination } from "../data";
import "./SearchFilters.css";

export const defaultFilters = { country: "", budget: 0, rating: 0, saved: false };
export type Filters = typeof defaultFilters;

export function matchesFilters(place: Destination, filters: Filters, favorites: string[]) {
  return (!filters.country || place.countryId === filters.country)
    && (!filters.budget || place.dailyCost <= filters.budget)
    && Number(place.rating) >= filters.rating
    && (!filters.saved || favorites.includes(place.id));
}

const sortedCountries = [...countries].sort((a, b) => a.name.localeCompare(b.name));
const step = 10000;
const ceiling = Math.ceil(Math.max(...destinations.map(place => place.dailyCost)) / step) * step;
const bins = Array.from({ length: 28 }, () => 0);
for (const place of destinations) bins[Math.min(27, Math.floor(place.dailyCost / ceiling * 28))]++;
const maxBin = Math.max(...bins);
const money = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

export function activeFilterChips(filters: Filters) {
  const chips: { key: keyof Filters; label: string }[] = [];
  if (filters.country) chips.push({ key: "country", label: sortedCountries.find(c => c.id === filters.country)?.name ?? filters.country });
  if (filters.budget) chips.push({ key: "budget", label: `Up to ${money.format(filters.budget)}/day` });
  if (filters.rating) chips.push({ key: "rating", label: `Rating ${filters.rating}+` });
  if (filters.saved) chips.push({ key: "saved", label: "Saved only" });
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
  useEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);
  const count = candidates.filter(place => matchesFilters(place, draft, favorites)).length;
  return (
    <dialog ref={dialog} className="search-filters" aria-labelledby="filter-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="filter-panel">
        <header><button type="button" aria-label="Close filters" onClick={onClose}>×</button><h2 id="filter-title">Filters</h2></header>
        <div className="filter-body">
          <section>
            <h3><label htmlFor="filter-country">Country</label></h3>
            <select id="filter-country" value={draft.country} onChange={e => setDraft({ ...draft, country: e.target.value })}>
              <option value="">All countries</option>
              {sortedCountries.map(country => <option key={country.id} value={country.id}>{country.name}</option>)}
            </select>
          </section>
          <section>
            <h3><label htmlFor="filter-budget">Daily budget</label></h3>
            <p>Estimated spending per traveller, excluding travel to the destination.</p>
            <div className="budget-chart" aria-hidden="true">{bins.map((n, i) =>
              <i key={i} data-muted={draft.budget > 0 && i / bins.length * ceiling > draft.budget}
                style={{ height: Math.max(5, n / maxBin * 100) + "%" }} />)}</div>
            <input type="range" id="filter-budget" min={step} max={ceiling} step={step} value={draft.budget || ceiling}
              aria-valuetext={draft.budget ? money.format(draft.budget) : "No maximum"}
              onChange={e => setDraft({ ...draft, budget: +e.target.value === ceiling ? 0 : +e.target.value })} />
            <div className="budget-value"><span>Maximum per day</span><strong>{draft.budget ? money.format(draft.budget) : "Any budget"}</strong></div>
          </section>
          <section>
            <h3 id="filter-rating">Minimum rating</h3>
            <div className="rating-options" role="group" aria-labelledby="filter-rating">{[0, 4.5, 4.7, 4.9].map(rating =>
              <button key={rating} type="button" aria-pressed={draft.rating === rating} onClick={() => setDraft({ ...draft, rating })}>
                {rating ? rating + "+" : "Any"}
              </button>)}</div>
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
