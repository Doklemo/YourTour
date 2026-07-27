"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCountry, getDestination } from "../../data";

export default function DestinationPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const destination = getDestination(params.slug);
  const country = destination ? getCountry(destination.countryId) : undefined;
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [origin, setOrigin] = useState("Lagos");
  const [days, setDays] = useState(5);
  const [travellers, setTravellers] = useState(2);
  const [style, setStyle] = useState("Comfort");

  const estimate = useMemo(() => {
    if (!destination) return 0;
    const originMultiplier: Record<string, number> = {
      Lagos: 1,
      Accra: 0.92,
      London: 1.2,
      "New York": 1.45,
    };
    const styleMultiplier: Record<string, number> = {
      Budget: 0.72,
      Comfort: 1,
      Premium: 1.65,
    };
    const transport =
      destination.travelCost * originMultiplier[origin] * travellers;
    const daily =
      destination.dailyCost *
      days *
      travellers *
      styleMultiplier[style];
    return Math.round((transport + daily) * 1.1);
  }, [days, destination, origin, style, travellers]);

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

  const formatNaira = (value: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(value);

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
          onClick={() => router.push("/")}
        >
          <span aria-hidden="true">←</span>
          Back to globe
        </button>
        <a className="destination-brand" href="/" aria-label="YourTour home">
          <span className="globe-brand-mark" aria-hidden="true">
            Y
          </span>
          YourTour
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
          <div className="destination-actions">
            <button
              className="primary-journey-action"
              type="button"
              onClick={() => setPlannerOpen(true)}
            >
              Estimate this trip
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
      </div>

      <div
        className={`planner-backdrop ${plannerOpen ? "visible" : ""}`}
        onClick={() => setPlannerOpen(false)}
        aria-hidden={!plannerOpen}
      />
      <aside
        className={`planner-drawer ${plannerOpen ? "visible" : ""}`}
        aria-hidden={!plannerOpen}
        aria-label="Trip estimate"
      >
        <div className="planner-drawer-topline">
          <span>Trip sketch · {destination.name}</span>
          <button
            type="button"
            onClick={() => setPlannerOpen(false)}
            aria-label="Close trip estimate"
          >
            ×
          </button>
        </div>
        <div className="planner-drawer-heading">
          <span>Plan with context</span>
          <h2>What could this journey cost?</h2>
          <p>
            Adjust the basics for an early planning range. Live flight and stay
            prices will come later.
          </p>
        </div>
        <div className="planner-fields">
          <label>
            <span>Starting from</span>
            <select value={origin} onChange={(event) => setOrigin(event.target.value)}>
              <option>Lagos</option>
              <option>Accra</option>
              <option>London</option>
              <option>New York</option>
            </select>
          </label>
          <label>
            <span>Days</span>
            <input
              type="number"
              min="1"
              max="21"
              value={days}
              onChange={(event) =>
                setDays(Math.max(1, Number(event.target.value)))
              }
            />
          </label>
          <label>
            <span>Travellers</span>
            <input
              type="number"
              min="1"
              max="10"
              value={travellers}
              onChange={(event) =>
                setTravellers(Math.max(1, Number(event.target.value)))
              }
            />
          </label>
          <label>
            <span>Travel style</span>
            <select value={style} onChange={(event) => setStyle(event.target.value)}>
              <option>Budget</option>
              <option>Comfort</option>
              <option>Premium</option>
            </select>
          </label>
        </div>
        <div className="planner-total">
          <span>Planning estimate</span>
          <strong>{formatNaira(estimate)}</strong>
          <small>Illustrative total · includes a 10% buffer</small>
        </div>
        <button className="continue-plan" type="button">
          Continue building this trip
          <span aria-hidden="true">→</span>
        </button>
      </aside>
    </main>
  );
}
