import { useState } from "react";
import { getDestination } from "../data";
import { itineraryFor, dayLabel } from "../itinerary";
import type { SavedPlan } from "../saved-plans";

export function TripActions({ plan }: { plan: SavedPlan }) {
  const [notice, setNotice] = useState("");
  const [expanded, setExpanded] = useState(false);
  const destination = getDestination(plan.destinationId);
  if (!destination) return null;
  const title = plan.title || plan.destination;
  const days = expanded ? itineraryFor(destination, plan.days, plan.itinerary) : [];
  const itineraryText = () => [
    ...(plan.title ? [plan.title] : []), plan.destination + ", " + plan.country,
    plan.startDate || "Dates flexible",
    `${plan.days} days · ${plan.adults + plan.children} travellers · ${plan.style}`,
    "Estimated total in NGN · " + plan.estimatedTotal.toLocaleString("en-NG"),
    ...days.map((day, i) => "\n" + dayLabel(i, plan.startDate) + "\n" + day),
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
    const text = itineraryText();
    setNotice("");
    try {
      if (navigator.share) await navigator.share({ title, text });
      else {
        await navigator.clipboard.writeText(text);
        setNotice("Itinerary copied.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setNotice("Sharing unavailable. Download the itinerary instead.");
      }
    }
  }
  return (
    <details className="trip-preview" onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary>Itinerary · ₦{plan.estimatedTotal.toLocaleString("en-NG")} estimated</summary>
      {days.map((day, i) => <div key={i}><strong>{dayLabel(i, plan.startDate)}</strong><p>{day}</p></div>)}
      <button type="button" onClick={download}>Download itinerary</button>
      <button type="button" onClick={share}>Share</button>
      <p role="status">{notice}</p>
    </details>
  );
}
