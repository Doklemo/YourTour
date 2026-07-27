"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Destination = {
  id: string;
  name: string;
  region: string;
  eyebrow: string;
  description: string;
  image: string;
  bestTime: string;
  duration: string;
  rating: string;
  dailyCost: number;
  travelCost: number;
  activities: string[];
};

type Country = {
  id: string;
  name: string;
  code: string;
  tagline: string;
  longitude: number;
  latitude: number;
  destinations: Destination[];
};

const countries: Country[] = [
  {
    id: "nigeria",
    name: "Nigeria",
    code: "NG",
    tagline: "Highlands, heritage & untamed nature",
    longitude: 8,
    latitude: 9,
    destinations: [
      {
        id: "obudu",
        name: "Obudu",
        region: "Cross River",
        eyebrow: "Mountain escape",
        description:
          "Cool highland air, rolling green ridges and long mornings above the clouds.",
        image: "/destinations/obudu.jpg",
        bestTime: "Oct — Feb",
        duration: "3–4 days",
        rating: "4.8",
        dailyCost: 95000,
        travelCost: 145000,
        activities: ["Cable-car views", "Waterfall trails", "Highland picnics"],
      },
      {
        id: "olumo",
        name: "Olumo Rock",
        region: "Abeokuta, Ogun",
        eyebrow: "Living history",
        description:
          "Climb through ancient pathways and hear the stories that shaped Egba history.",
        image: "/destinations/olumo.jpg",
        bestTime: "Nov — Mar",
        duration: "1–2 days",
        rating: "4.6",
        dailyCost: 65000,
        travelCost: 45000,
        activities: ["Guided rock climb", "Heritage stories", "City viewpoints"],
      },
      {
        id: "lekki",
        name: "Lekki Conservation",
        region: "Lagos",
        eyebrow: "Urban nature",
        description:
          "A canopy-level walk through wetlands, woodland and quiet pockets of wild Lagos.",
        image: "/destinations/lekki.jpg",
        bestTime: "Nov — Feb",
        duration: "Half day",
        rating: "4.7",
        dailyCost: 48000,
        travelCost: 18000,
        activities: ["Canopy walk", "Bird watching", "Nature photography"],
      },
    ],
  },
  {
    id: "italy",
    name: "Italy",
    code: "IT",
    tagline: "Coastlines, old cities & alpine silence",
    longitude: 12,
    latitude: 42,
    destinations: [
      {
        id: "amalfi",
        name: "Amalfi Coast",
        region: "Campania",
        eyebrow: "Coastal escape",
        description:
          "Cliffside villages, quiet coves and slow Mediterranean evenings.",
        image: "/destinations/amalfi.jpg",
        bestTime: "Apr — Jun",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 240000,
        travelCost: 1350000,
        activities: ["Coastal boat day", "Path of the Gods", "Village dining"],
      },
      {
        id: "dolomites",
        name: "The Dolomites",
        region: "Northern Italy",
        eyebrow: "Alpine adventure",
        description:
          "Sculpted peaks, mirror lakes and trails that open into impossible views.",
        image: "/destinations/dolomites.jpg",
        bestTime: "Jun — Sep",
        duration: "5–7 days",
        rating: "4.9",
        dailyCost: 210000,
        travelCost: 1420000,
        activities: ["Alpine hiking", "Lake drives", "Mountain refugios"],
      },
      {
        id: "venice",
        name: "Venice",
        region: "Veneto",
        eyebrow: "City of water",
        description:
          "A maze of canals, hidden courtyards and luminous evenings on the lagoon.",
        image: "/destinations/venice.jpg",
        bestTime: "Mar — May",
        duration: "3–4 days",
        rating: "4.7",
        dailyCost: 260000,
        travelCost: 1380000,
        activities: ["Lagoon crossing", "Hidden Venice walk", "Murano studios"],
      },
    ],
  },
  {
    id: "japan",
    name: "Japan",
    code: "JP",
    tagline: "Ancient rituals, future cities & sacred peaks",
    longitude: 138,
    latitude: 36,
    destinations: [
      {
        id: "kyoto",
        name: "Kyoto",
        region: "Kansai",
        eyebrow: "Cultural journey",
        description:
          "Temple mornings, lantern-lit lanes and gardens designed for stillness.",
        image: "/destinations/kyoto.jpg",
        bestTime: "Mar — May",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 190000,
        travelCost: 1850000,
        activities: ["Temple trail", "Tea ceremony", "Gion evening walk"],
      },
      {
        id: "fuji",
        name: "Fuji Five Lakes",
        region: "Yamanashi",
        eyebrow: "Nature & stillness",
        description:
          "Lake reflections, forest paths and an iconic mountain changing with the light.",
        image: "/destinations/fuji.jpg",
        bestTime: "Apr — Oct",
        duration: "2–3 days",
        rating: "4.8",
        dailyCost: 155000,
        travelCost: 1850000,
        activities: ["Lakeside cycling", "Fuji viewpoints", "Onsen evening"],
      },
      {
        id: "tokyo",
        name: "Tokyo After Dark",
        region: "Tokyo",
        eyebrow: "Electric city",
        description:
          "Immersive art, tiny listening bars and neighbourhoods that never repeat.",
        image: "/destinations/tokyo.jpg",
        bestTime: "Mar — May",
        duration: "4–7 days",
        rating: "4.8",
        dailyCost: 220000,
        travelCost: 1820000,
        activities: ["Night food tour", "Digital art museum", "City observatory"],
      },
    ],
  },
];

const landMasses = [
  [
    [-17, 37],
    [10, 37],
    [32, 31],
    [45, 12],
    [37, -10],
    [20, -35],
    [5, -34],
    [-9, -5],
    [-17, 15],
  ],
  [
    [-10, 36],
    [5, 44],
    [20, 42],
    [35, 55],
    [25, 70],
    [-5, 60],
  ],
  [
    [25, 40],
    [60, 70],
    [130, 55],
    [150, 40],
    [138, 20],
    [105, 8],
    [75, 15],
    [45, 30],
  ],
  [
    [-168, 70],
    [-130, 72],
    [-60, 50],
    [-80, 10],
    [-120, 25],
    [-135, 50],
  ],
  [
    [-82, 10],
    [-60, 8],
    [-35, -20],
    [-55, -55],
    [-72, -25],
  ],
  [
    [112, -10],
    [155, -10],
    [150, -40],
    [115, -35],
  ],
] as const;

function Globe({
  country,
  onRotate,
}: {
  country: Country;
  onRotate: (direction: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countryRef = useRef(country);

  useEffect(() => {
    countryRef.current = country;
  }, [country]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    let rotation = (-countryRef.current.longitude * Math.PI) / 180;
    let stars: Array<{ x: number; y: number; size: number; alpha: number }> = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: 76 }, (_, index) => ({
        x: ((index * 97.3) % 100) * (rect.width / 100),
        y: ((index * 53.7) % 100) * (rect.height / 100),
        size: index % 7 === 0 ? 1.6 : 0.8,
        alpha: 0.16 + ((index * 17) % 55) / 100,
      }));
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const project = (
      longitude: number,
      latitude: number,
      cx: number,
      cy: number,
      radius: number,
      localRotation: number,
    ) => {
      const lon = (longitude * Math.PI) / 180 + localRotation;
      const lat = (latitude * Math.PI) / 180;
      const cosLat = Math.cos(lat);
      return {
        x: cx + radius * cosLat * Math.sin(lon),
        y: cy - radius * Math.sin(lat),
        z: cosLat * Math.cos(lon),
      };
    };

    const draw = (time: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.31;
      const target = (-countryRef.current.longitude * Math.PI) / 180;
      let difference = target - rotation;
      while (difference > Math.PI) difference -= Math.PI * 2;
      while (difference < -Math.PI) difference += Math.PI * 2;
      rotation += difference * 0.028;

      context.clearRect(0, 0, width, height);

      stars.forEach((star, index) => {
        context.beginPath();
        context.fillStyle = `rgba(199, 231, 255, ${
          star.alpha + Math.sin(time / 950 + index) * 0.08
        })`;
        context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        context.fill();
      });

      const halo = context.createRadialGradient(
        cx,
        cy,
        radius * 0.62,
        cx,
        cy,
        radius * 1.55,
      );
      halo.addColorStop(0, "rgba(33, 195, 255, .24)");
      halo.addColorStop(0.5, "rgba(20, 131, 230, .09)");
      halo.addColorStop(1, "rgba(2, 13, 29, 0)");
      context.fillStyle = halo;
      context.beginPath();
      context.arc(cx, cy, radius * 1.55, 0, Math.PI * 2);
      context.fill();

      const ocean = context.createRadialGradient(
        cx - radius * 0.32,
        cy - radius * 0.36,
        radius * 0.05,
        cx,
        cy,
        radius,
      );
      ocean.addColorStop(0, "#66d8ff");
      ocean.addColorStop(0.18, "#1669ad");
      ocean.addColorStop(0.7, "#06396c");
      ocean.addColorStop(1, "#02162f");
      context.fillStyle = ocean;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fill();

      context.save();
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.clip();

      context.lineWidth = 0.7;
      context.strokeStyle = "rgba(177, 226, 255, .18)";

      for (let latitude = -60; latitude <= 60; latitude += 20) {
        context.beginPath();
        let started = false;
        for (let longitude = -180; longitude <= 180; longitude += 4) {
          const point = project(longitude, latitude, cx, cy, radius, rotation);
          if (point.z > 0) {
            if (!started) context.moveTo(point.x, point.y);
            else context.lineTo(point.x, point.y);
            started = true;
          } else {
            started = false;
          }
        }
        context.stroke();
      }

      for (let longitude = -180; longitude < 180; longitude += 20) {
        context.beginPath();
        let started = false;
        for (let latitude = -88; latitude <= 88; latitude += 3) {
          const point = project(longitude, latitude, cx, cy, radius, rotation);
          if (point.z > 0) {
            if (!started) context.moveTo(point.x, point.y);
            else context.lineTo(point.x, point.y);
            started = true;
          } else {
            started = false;
          }
        }
        context.stroke();
      }

      landMasses.forEach((mass) => {
        const points = mass.map(([longitude, latitude]) =>
          project(longitude, latitude, cx, cy, radius, rotation),
        );
        if (!points.some((point) => point.z > 0.1)) return;
        context.beginPath();
        points.forEach((point, index) => {
          if (index === 0) context.moveTo(point.x, point.y);
          else context.lineTo(point.x, point.y);
        });
        context.closePath();
        context.fillStyle = "rgba(56, 174, 184, .74)";
        context.shadowColor = "rgba(80, 239, 221, .28)";
        context.shadowBlur = 12;
        context.fill();
        context.shadowBlur = 0;
        context.strokeStyle = "rgba(129, 251, 229, .28)";
        context.lineWidth = 1;
        context.stroke();
      });

      const selected = project(
        countryRef.current.longitude,
        countryRef.current.latitude,
        cx,
        cy,
        radius,
        rotation,
      );
      if (selected.z > 0) {
        const pulse = 9 + Math.sin(time / 360) * 3;
        context.fillStyle = "rgba(255, 95, 122, .18)";
        context.beginPath();
        context.arc(selected.x, selected.y, pulse * 2.1, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#ff5f7a";
        context.beginPath();
        context.arc(selected.x, selected.y, 5.5, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = "rgba(255,255,255,.85)";
        context.lineWidth = 1.5;
        context.beginPath();
        context.arc(selected.x, selected.y, pulse, 0, Math.PI * 2);
        context.stroke();
      }

      const shine = context.createRadialGradient(
        cx - radius * 0.45,
        cy - radius * 0.52,
        0,
        cx - radius * 0.45,
        cy - radius * 0.52,
        radius,
      );
      shine.addColorStop(0, "rgba(255,255,255,.24)");
      shine.addColorStop(0.45, "rgba(255,255,255,.03)");
      shine.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = shine;
      context.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      context.restore();

      context.strokeStyle = "rgba(117, 221, 255, .72)";
      context.lineWidth = 1.25;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.stroke();

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="globe-shell">
      <canvas
        ref={canvasRef}
        className="globe-canvas"
        aria-label={`Interactive globe focused on ${country.name}`}
      />
      <div className="globe-caption" aria-live="polite">
        <span className="globe-code">{country.code}</span>
        <span>
          <strong>{country.name}</strong>
          {country.tagline}
        </span>
      </div>
      <div className="globe-controls" aria-label="Rotate through countries">
        <button type="button" onClick={() => onRotate(-1)} aria-label="Previous country">
          ←
        </button>
        <span>Drag the idea. Tap a country.</span>
        <button type="button" onClick={() => onRotate(1)} aria-label="Next country">
          →
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [countryIndex, setCountryIndex] = useState(0);
  const [destinationId, setDestinationId] = useState("obudu");
  const [origin, setOrigin] = useState("Lagos");
  const [days, setDays] = useState(5);
  const [travellers, setTravellers] = useState(2);
  const [style, setStyle] = useState("Comfort");
  const detailRef = useRef<HTMLElement>(null);

  const country = countries[countryIndex];
  const destination =
    country.destinations.find((item) => item.id === destinationId) ??
    country.destinations[0];

  const chooseCountry = (index: number) => {
    setCountryIndex(index);
    setDestinationId(countries[index].destinations[0].id);
  };

  const rotateCountry = (direction: number) => {
    const next = (countryIndex + direction + countries.length) % countries.length;
    chooseCountry(next);
  };

  const openDestination = (item: Destination) => {
    setDestinationId(item.id);
    window.setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const estimate = useMemo(() => {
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
    const transport = destination.travelCost * originMultiplier[origin] * travellers;
    const daily =
      destination.dailyCost *
      days *
      travellers *
      styleMultiplier[style];
    return Math.round((transport + daily) * 1.1);
  }, [days, destination, origin, style, travellers]);

  const formatNaira = (value: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <main>
      <section className="explorer" id="explore">
        <div className="aurora aurora-one" />
        <div className="aurora aurora-two" />

        <header className="site-header">
          <a className="brand" href="#explore" aria-label="YourTour home">
            <span className="brand-mark" aria-hidden="true">
              Y
            </span>
            <span>YourTour</span>
          </a>
          <nav aria-label="Primary navigation">
            <a href="#explore">Explore</a>
            <a href="#destination">Destinations</a>
            <a href="#budget">Trip cost</a>
          </nav>
          <button
            className="header-action"
            type="button"
            onClick={() =>
              document.getElementById("budget")?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Plan a trip
          </button>
        </header>

        <div className="world-title" aria-hidden="true">
          <span>EXPLORE</span>
          <strong>YOUR WORLD</strong>
        </div>

        <div className="explorer-grid">
          <aside className="country-rail" aria-label="Choose a country">
            <span className="rail-label">Featured countries</span>
            {countries.map((item, index) => (
              <button
                key={item.id}
                className={index === countryIndex ? "active" : ""}
                type="button"
                onClick={() => chooseCountry(index)}
                aria-pressed={index === countryIndex}
              >
                <span>0{index + 1}</span>
                {item.name}
              </button>
            ))}
          </aside>

          <Globe country={country} onRotate={rotateCountry} />

          <aside className="destination-rail" aria-live="polite">
            <div className="rail-heading">
              <span>Discover</span>
              <strong>{country.name}</strong>
              <small>{country.destinations.length} curated escapes</small>
            </div>
            <div className="destination-cards">
              {country.destinations.map((item, index) => (
                <button
                  className={`destination-card ${
                    item.id === destination.id ? "selected" : ""
                  }`}
                  key={item.id}
                  type="button"
                  onClick={() => openDestination(item)}
                >
                  <img src={item.image} alt="" />
                  <span className="card-scrim" />
                  <span className="card-number">0{index + 1}</span>
                  <span className="card-copy">
                    <small>{item.eyebrow}</small>
                    <strong>{item.name}</strong>
                    <em>{item.region}</em>
                  </span>
                  <span className="card-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              ))}
            </div>
          </aside>
        </div>

        <div className="scroll-cue" aria-hidden="true">
          <span />
          Scroll to journey
        </div>
      </section>

      <section
        className="destination-detail"
        id="destination"
        ref={detailRef}
        style={{ backgroundImage: `url(${destination.image})` }}
      >
        <div className="detail-overlay" />
        <header className="detail-topline">
          <span>{destination.eyebrow}</span>
          <span>
            {country.name} / {destination.region}
          </span>
        </header>

        <div className="detail-content">
          <div className="detail-intro">
            <span className="detail-kicker">Selected journey</span>
            <h1>{destination.name}</h1>
            <p>{destination.description}</p>
            <div className="detail-facts">
              <span>
                <small>Best time</small>
                {destination.bestTime}
              </span>
              <span>
                <small>Suggested stay</small>
                {destination.duration}
              </span>
              <span>
                <small>Traveller rating</small>
                ★ {destination.rating}
              </span>
            </div>
          </div>

          <div className="experience-panel">
            <span className="panel-label">Why you’ll love it</span>
            {destination.activities.map((activity, index) => (
              <div className="experience-item" key={activity}>
                <span>0{index + 1}</span>
                <strong>{activity}</strong>
              </div>
            ))}
            <blockquote>
              “The pace changed the moment we arrived. Every view felt like a
              reason to stay one more day.”
            </blockquote>
            <small className="review-note">Early traveller story · Prototype content</small>
          </div>
        </div>

        <div className="planner" id="budget">
          <div className="planner-heading">
            <span>Trip sketch</span>
            <strong>What could this journey cost?</strong>
          </div>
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
              onChange={(event) => setDays(Math.max(1, Number(event.target.value)))}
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
          <div className="estimate">
            <span>Planning estimate</span>
            <strong>{formatNaira(estimate)}</strong>
            <small>Illustrative range · includes a 10% buffer</small>
          </div>
          <button className="save-trip" type="button">
            Build this trip <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <section className="journey-preview">
        <div>
          <span className="section-kicker">From curiosity to clarity</span>
          <h2>One place to discover, understand and plan.</h2>
        </div>
        <div className="journey-steps">
          <article>
            <span>01</span>
            <strong>Explore globally</strong>
            <p>Move through countries visually instead of searching from a blank box.</p>
          </article>
          <article>
            <span>02</span>
            <strong>Choose confidently</strong>
            <p>See the season, pace, experience and traveller context that matter.</p>
          </article>
          <article>
            <span>03</span>
            <strong>Plan realistically</strong>
            <p>Turn inspiration into a practical budget and a shareable itinerary.</p>
          </article>
        </div>
      </section>

      <footer>
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true">
            Y
          </span>
          <strong>YourTour</strong>
          <p>The world is closer when you know where to begin.</p>
        </div>
        <div className="photo-credits">
          <span>Prototype photography</span>
          <p>
            Destination photographs are sourced from Wikimedia Commons under
            their respective Creative Commons or public-domain terms.
          </p>
          <a
            href="https://commons.wikimedia.org/"
            target="_blank"
            rel="noreferrer"
          >
            View source library ↗
          </a>
        </div>
        <small>© 2026 YourTour concept</small>
      </footer>
    </main>
  );
}
