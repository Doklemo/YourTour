import { useEffect, useId, useRef, useState } from "react";
import { getDestination } from "../data";
import { itineraryFor, dayLabel } from "../itinerary";
import type { SavedPlan } from "../saved-plans";

import { shareUrl } from "../shared-plan";
import { useTravelDefaults } from "./TravelDefaults";

function AverageLabel({ label, explanation }: { label: string; explanation: string }) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<"preview" | "pinned" | null>(null);

  useEffect(() => {
    if (!mode) return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setMode(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setMode(null);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [mode]);

  return (
    <dt>
      {label}
      <span className="trip-info" ref={root}
        onPointerEnter={event => { if (event.pointerType === "mouse" && !mode) setMode("preview"); }}
        onPointerLeave={() => { if (mode === "preview") setMode(null); }}>
        <button type="button" aria-label={`How is ${label.toLowerCase()} calculated?`}
          aria-expanded={!!mode} aria-describedby={id}
          onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setMode("preview"); }}
          onBlur={() => setMode(null)}
          onClick={() => setMode(mode === "pinned" ? null : "pinned")}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5m0-9v.3" />
          </svg>
        </button>
        <span id={id} role="tooltip" hidden={!mode}>{explanation}</span>
      </span>
    </dt>
  );
}

export function TripActions({ plan }: { plan: SavedPlan }) {
  const [notice, setNotice] = useState("");
  const [expanded, setExpanded] = useState(false);
  const { money: amount } = useTravelDefaults();
  const [link, setLink] = useState("");
  useEffect(() => {
    if (!expanded) return;
    let active = true;
    shareUrl(plan.destinationId, plan).then(url => {
      if (active) setLink(url);
    }).catch(() => {
      if (active) setNotice("Unable to create a link. Download the itinerary instead.");
    });
    return () => { active = false; };
  }, [expanded, plan]);
  const destination = getDestination(plan.destinationId);
  if (!destination) return null;
  const title = plan.title || plan.destination;
  const days = expanded ? itineraryFor(destination, plan.days, plan.itinerary) : [];
  const label = (i: number) => dayLabel(i, plan.startDate) +
    (plan.dayDestinations ? " · " + getDestination(plan.dayDestinations[i])?.name : "");
  const itineraryText = () => [
    ...(plan.title ? [plan.title] : []), plan.destination + ", " + plan.country,
    plan.startDate || "Dates flexible",
    `${plan.days} days · ${plan.adults + plan.children} travellers · ${plan.style}`,
    "Estimated total in NGN · " + plan.estimatedTotal.toLocaleString("en-NG"),
    ...days.map((day, i) => "\n" + label(i) + "\n" + day),
  ].join("\n");
  function download() {
    const text = itineraryText();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    link.download = `yourtour-${plan.destinationId}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  async function share() {
    setNotice("");
    try {
      if (navigator.share) await navigator.share({ title, url: link });
      else {
        await navigator.clipboard.writeText(link);
        setNotice("Trip link copied.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setNotice("Sharing unavailable. Download the itinerary instead.");
      }
    }
  }
  return (
    <details className="trip-preview" onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18M7 14h3m4 0h3M7 17h3" /></svg>
        <span>Itinerary</span>
        <span className="trip-total">Est. total <strong>{amount(plan.estimatedTotal)}</strong></span>
        <svg className="trip-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      <div className="trip-body">
        <dl className="trip-averages">
          <div>
            <AverageLabel label="Average per day" explanation="The estimated trip total divided by the number of days. This covers everyone travelling." />
            <dd>{amount(plan.estimatedTotal / plan.days)}</dd>
          </div>
          <div>
            <AverageLabel label="Average per traveller" explanation="The estimated trip total split equally among all travellers, including children, for the entire trip." />
            <dd>{amount(plan.estimatedTotal / (plan.adults + plan.children))}</dd>
          </div>
        </dl>
        <ol className="trip-timeline">
          {days.map((day, i) => (
            <li key={i}>
              <strong>{label(i)}</strong>
              <p>{day.trim() || "No activities planned yet."}</p>
            </li>
          ))}
        </ol>
        <div className="trip-tools">
          <button type="button" onClick={download}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></svg>
            Download itinerary
          </button>
          <button type="button" disabled={!link} onClick={share} title="Anyone with this link can view your itinerary and costs">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="3" /><circle cx="18" cy="5" r="3" /><circle cx="18" cy="19" r="3" /><path d="m9 10 6-4M9 14l6 4" /></svg>
            Share
          </button>
        </div>
      </div>
      <p role="status">{notice}</p>
    </details>
  );
}
