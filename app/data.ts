import {
  extraDestinationSeeds,
} from "./extra-destinations";

export type Destination = {
  id: string;
  countryId: string;
  name: string;
  region: string;
  eyebrow: string;
  description: string;
  story: string;
  image: string;
  bestTime: string;
  duration: string;
  rating: string;
  dailyCost: number;
  travelCost: number;
  activities: string[];
};

export type Country = {
  id: string;
  name: string;
  code: string;
  isoA3: string;
  isoA2: string;
  tagline: string;
  longitude: number;
  latitude: number;
  language: string;
  currency: string;
  mainAirport: string;
  entryNote: string;
  healthNote: string;
  connectivity: string;
  destinations: Destination[];
};

export const countries: Country[] = [
  {
    id: "nigeria",
    name: "Nigeria",
    code: "NG",
    isoA3: "NGA",
    isoA2: "NG",
    tagline: "Highlands, heritage & untamed nature",
    longitude: 8,
    latitude: 9,
    language: "English",
    currency: "Nigerian naira (NGN)",
    mainAirport: "Lagos (LOS) or Abuja (ABV)",
    entryNote:
      "Confirm passport validity and Nigeria’s visa rules for your nationality before booking.",
    healthNote:
      "Carry proof of any required vaccinations and check current malaria guidance with a clinician.",
    connectivity: "Local SIMs and eSIMs are widely available in major cities.",
    destinations: [
      {
        id: "obudu",
        countryId: "nigeria",
        name: "Obudu",
        region: "Cross River",
        eyebrow: "Mountain escape",
        description:
          "Cool highland air, rolling green ridges and long mornings above the clouds.",
        story:
          "Obudu trades the familiar heat of the lowlands for winding mountain roads, deep green valleys and a slower rhythm. It is the kind of place that invites unhurried mornings, long walks and one more night than you planned.",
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
        countryId: "nigeria",
        name: "Olumo Rock",
        region: "Abeokuta, Ogun",
        eyebrow: "Living history",
        description:
          "Climb through ancient pathways and hear the stories that shaped Egba history.",
        story:
          "More than a viewpoint, Olumo Rock is a living record of refuge, resilience and community. Its pathways open onto wide views of Abeokuta while local guides connect the landscape to the people who protected and built around it.",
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
        countryId: "nigeria",
        name: "Lekki Conservation",
        region: "Lagos",
        eyebrow: "Urban nature",
        description:
          "A canopy-level walk through wetlands, woodland and quiet pockets of wild Lagos.",
        story:
          "Just beyond Lagos traffic is a protected stretch of wetland and woodland where the city falls quiet. The canopy walkway creates a rare elevated view across the reserve and makes the visit feel adventurous without leaving town.",
        image: "/destinations/lekki.jpg",
        bestTime: "Nov — Feb",
        duration: "Half day",
        rating: "4.7",
        dailyCost: 48000,
        travelCost: 18000,
        activities: ["Canopy walk", "Bird watching", "Nature photography"],
      },
      {
        id: "yankari",
        countryId: "nigeria",
        name: "Yankari Reserve",
        region: "Bauchi",
        eyebrow: "Wildlife & warm springs",
        description:
          "Savanna game drives, elephant country and a clear natural spring made for slow afternoons.",
        story:
          "Yankari brings together wildlife, open savanna and Wikki Warm Spring in one of Nigeria’s most distinctive nature escapes. A guided stay gives travellers time for early drives, birdlife and quiet hours at the spring.",
        image:
          "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Apr",
        duration: "3–4 days",
        rating: "4.6",
        dailyCost: 115000,
        travelCost: 175000,
        activities: ["Guided game drive", "Wikki Warm Spring", "Bird watching"],
      },
    ],
  },
  {
    id: "italy",
    name: "Italy",
    code: "IT",
    isoA3: "ITA",
    isoA2: "IT",
    tagline: "Coastlines, old cities & alpine silence",
    longitude: 12,
    latitude: 42,
    language: "Italian",
    currency: "Euro (EUR)",
    mainAirport: "Rome Fiumicino (FCO) or Milan Malpensa (MXP)",
    entryNote:
      "Check Schengen entry and visa requirements for your passport, including proof-of-funds rules.",
    healthNote:
      "Travel insurance is strongly recommended; carry prescriptions in original packaging.",
    connectivity: "EU roaming, local SIMs and eSIMs are widely available.",
    destinations: [
      {
        id: "amalfi",
        countryId: "italy",
        name: "Amalfi Coast",
        region: "Campania",
        eyebrow: "Coastal escape",
        description:
          "Cliffside villages, quiet coves and slow Mediterranean evenings.",
        story:
          "The Amalfi Coast rewards slow travel. Roads curl above the sea, villages stack up the cliffs and every terrace seems designed for sunset. Boats, walking paths and long lunches reveal a coast that feels different from every angle.",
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
        countryId: "italy",
        name: "The Dolomites",
        region: "Northern Italy",
        eyebrow: "Alpine adventure",
        description:
          "Sculpted peaks, mirror lakes and trails that open into impossible views.",
        story:
          "The Dolomites turn every journey between villages into part of the experience. Pale limestone towers rise over meadows and lakes, with mountain refuges providing warm stops between panoramic walks.",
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
        countryId: "italy",
        name: "Venice",
        region: "Veneto",
        eyebrow: "City of water",
        description:
          "A maze of canals, hidden courtyards and luminous evenings on the lagoon.",
        story:
          "Venice is best understood away from the shortest route. Each bridge opens a new composition of water, stone and daily life, while the quieter islands and neighbourhoods bring texture beyond the familiar landmarks.",
        image: "/destinations/venice.jpg",
        bestTime: "Mar — May",
        duration: "3–4 days",
        rating: "4.7",
        dailyCost: 260000,
        travelCost: 1380000,
        activities: ["Lagoon crossing", "Hidden Venice walk", "Murano studios"],
      },
      {
        id: "rome",
        countryId: "italy",
        name: "Rome",
        region: "Lazio",
        eyebrow: "Ancient capital",
        description:
          "Layered history, neighbourhood trattorias and monumental streets built for wandering.",
        story:
          "Rome works best when the major landmarks are balanced with slower neighbourhood days. Early starts make the ancient sites calmer, while Trastevere and Testaccio reward travellers who leave room for unplanned meals.",
        image:
          "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "4–5 days",
        rating: "4.8",
        dailyCost: 235000,
        travelCost: 1380000,
        activities: ["Ancient Rome walk", "Vatican morning", "Trastevere dining"],
      },
    ],
  },
  {
    id: "japan",
    name: "Japan",
    code: "JP",
    isoA3: "JPN",
    isoA2: "JP",
    tagline: "Ancient rituals, future cities & sacred peaks",
    longitude: 138,
    latitude: 36,
    language: "Japanese",
    currency: "Japanese yen (JPY)",
    mainAirport: "Tokyo Haneda (HND) or Narita (NRT)",
    entryNote:
      "Check Japan’s current visa-exemption or visitor-visa rules for your passport.",
    healthNote:
      "Travel insurance is recommended; some medicines require advance import permission.",
    connectivity: "Visitor eSIMs, pocket Wi-Fi and excellent public Wi-Fi coverage are common.",
    destinations: [
      {
        id: "kyoto",
        countryId: "japan",
        name: "Kyoto",
        region: "Kansai",
        eyebrow: "Cultural journey",
        description:
          "Temple mornings, lantern-lit lanes and gardens designed for stillness.",
        story:
          "Kyoto reveals itself through rhythm: an early temple visit, a garden contemplated slowly and an evening walk through lanes of warm timber and paper light. Its most memorable moments often arrive between the major sights.",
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
        countryId: "japan",
        name: "Fuji Five Lakes",
        region: "Yamanashi",
        eyebrow: "Nature & stillness",
        description:
          "Lake reflections, forest paths and an iconic mountain changing with the light.",
        story:
          "Around the northern base of Mount Fuji, five lakes create room to pause. Clear mornings bring the sharpest mountain views; later hours are for cycling, forest walks and hot springs beneath a changing sky.",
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
        countryId: "japan",
        name: "Tokyo After Dark",
        region: "Tokyo",
        eyebrow: "Electric city",
        description:
          "Immersive art, tiny listening bars and neighbourhoods that never repeat.",
        story:
          "Tokyo becomes a collection of distinct worlds after sunset. A single evening can move from precise counter dining to glowing crossings, quiet listening rooms and skyline views that make the city feel endless.",
        image: "/destinations/tokyo.jpg",
        bestTime: "Mar — May",
        duration: "4–7 days",
        rating: "4.8",
        dailyCost: 220000,
        travelCost: 1820000,
        activities: ["Night food tour", "Digital art museum", "City observatory"],
      },
      {
        id: "okinawa",
        countryId: "japan",
        name: "Okinawa",
        region: "Ryukyu Islands",
        eyebrow: "Island rhythm",
        description:
          "Clear subtropical water, coral reefs and a distinct island culture far from Tokyo’s pace.",
        story:
          "Okinawa adds an entirely different register to a Japan journey. Its beaches, island food and Ryukyuan history make it a restorative final chapter after the intensity of the major cities.",
        image:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "4–6 days",
        rating: "4.7",
        dailyCost: 175000,
        travelCost: 1950000,
        activities: ["Reef snorkelling", "Island road trip", "Ryukyu heritage"],
      },
    ],
  },
  {
    id: "france",
    name: "France",
    code: "FR",
    isoA3: "FRA",
    isoA2: "FR",
    tagline: "Art, alpine lakes & slow countryside",
    longitude: 2,
    latitude: 46,
    language: "French",
    currency: "Euro (EUR)",
    mainAirport: "Paris Charles de Gaulle (CDG)",
    entryNote:
      "Confirm Schengen visa and entry rules, passport validity, accommodation and insurance requirements.",
    healthNote:
      "Travel insurance and a copy of prescriptions are recommended.",
    connectivity: "Local SIMs, eSIMs and rail-station Wi-Fi are easy to arrange.",
    destinations: [
      {
        id: "paris",
        countryId: "france",
        name: "Paris",
        region: "Île-de-France",
        eyebrow: "Art & city life",
        description:
          "Museum mornings, river evenings and neighbourhoods that reward unhurried exploration.",
        story:
          "Paris becomes more personal when each day combines one major institution with a single neighbourhood. The Seine, markets and small cafés create the connective tissue between its famous monuments.",
        image:
          "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 275000,
        travelCost: 1320000,
        activities: ["Louvre morning", "Seine cruise", "Montmartre walk"],
      },
      {
        id: "provence",
        countryId: "france",
        name: "Provence",
        region: "Southern France",
        eyebrow: "Countryside escape",
        description:
          "Hill towns, market mornings and lavender-coloured landscapes under generous light.",
        story:
          "Provence is a journey of short drives and long stops. Village markets, vineyard roads and stone towns make a rental car useful, while the landscape changes noticeably with the season.",
        image:
          "https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Jul",
        duration: "5–7 days",
        rating: "4.8",
        dailyCost: 250000,
        travelCost: 1420000,
        activities: ["Village markets", "Lavender route", "Vineyard lunch"],
      },
      {
        id: "mont-saint-michel",
        countryId: "france",
        name: "Mont-Saint-Michel",
        region: "Normandy",
        eyebrow: "Tidal landmark",
        description:
          "A medieval abbey rising above vast tidal flats on the Normandy coast.",
        story:
          "The experience changes with the tide and the hour. Staying nearby makes it possible to see the island after day visitors leave, when stone lanes and the illuminated abbey feel almost suspended in time.",
        image:
          "https://images.unsplash.com/photo-1591192617272-64be39d918c6?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Sep",
        duration: "1–2 days",
        rating: "4.7",
        dailyCost: 220000,
        travelCost: 1430000,
        activities: ["Abbey visit", "Tidal-bay walk", "Normandy food"],
      },
      {
        id: "annecy",
        countryId: "france",
        name: "Annecy",
        region: "French Alps",
        eyebrow: "Lake & mountain",
        description:
          "Clear alpine water, cycling paths and a compact old town beneath mountain ridges.",
        story:
          "Annecy pairs an easy old-town base with immediate access to the lake and surrounding peaks. It suits travellers who want active mornings and relaxed waterfront evenings without a complicated itinerary.",
        image:
          "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Sep",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 235000,
        travelCost: 1460000,
        activities: ["Lake cycling", "Old-town market", "Alpine day hike"],
      },
    ],
  },
  {
    id: "kenya",
    name: "Kenya",
    code: "KE",
    isoA3: "KEN",
    isoA2: "KE",
    tagline: "Wild horizons, highlands & Indian Ocean",
    longitude: 37,
    latitude: 0.5,
    language: "Swahili & English",
    currency: "Kenyan shilling (KES)",
    mainAirport: "Nairobi Jomo Kenyatta (NBO)",
    entryNote:
      "Confirm Kenya’s electronic travel authorisation requirements before departure.",
    healthNote:
      "Check yellow-fever and malaria guidance based on your route; suitable insurance is important.",
    connectivity: "eSIMs and local mobile data are reliable in cities and major tourism corridors.",
    destinations: [
      {
        id: "maasai-mara",
        countryId: "kenya",
        name: "Maasai Mara",
        region: "Rift Valley",
        eyebrow: "Classic safari",
        description:
          "Big skies, open grasslands and exceptional wildlife viewing with experienced guides.",
        story:
          "The Mara is most rewarding when the lodge, transfer and game-drive rhythm are planned together. A good guide reads the landscape, avoids rushed sightings and adds meaning to every hour in the reserve.",
        image:
          "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jul — Oct",
        duration: "3–5 days",
        rating: "4.9",
        dailyCost: 310000,
        travelCost: 620000,
        activities: ["Sunrise game drive", "Conservancy visit", "Bush breakfast"],
      },
      {
        id: "diani",
        countryId: "kenya",
        name: "Diani Beach",
        region: "Kwale Coast",
        eyebrow: "Indian Ocean",
        description:
          "White sand, warm water and reef adventures on Kenya’s relaxed southern coast.",
        story:
          "Diani is an easy place to slow down after a safari. Calm beach days can be mixed with dhow trips, reef excursions and meals shaped by coastal Swahili flavours.",
        image:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Dec — Mar",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 180000,
        travelCost: 680000,
        activities: ["Reef snorkelling", "Dhow sunset", "Coastal food tour"],
      },
      {
        id: "nairobi",
        countryId: "kenya",
        name: "Nairobi",
        region: "Nairobi County",
        eyebrow: "Gateway city",
        description:
          "Wildlife encounters, contemporary culture and one of Africa’s most energetic food scenes.",
        story:
          "Nairobi deserves more than a transit night. The national park, museums, creative studios and excellent restaurants make it a useful two-day introduction before travelling deeper into Kenya.",
        image:
          "https://images.unsplash.com/photo-1611348524140-53c9a25263d6?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Oct",
        duration: "2–3 days",
        rating: "4.6",
        dailyCost: 155000,
        travelCost: 560000,
        activities: ["Nairobi National Park", "Creative district", "Local dining"],
      },
      {
        id: "amboseli",
        countryId: "kenya",
        name: "Amboseli",
        region: "Kajiado",
        eyebrow: "Elephants & Kilimanjaro",
        description:
          "Elephant herds crossing broad plains beneath the silhouette of Kilimanjaro.",
        story:
          "Amboseli’s open landscape makes wildlife easy to see, while clear mornings can reveal Kilimanjaro beyond the plains. Two or three nights give enough time for different light and viewing conditions.",
        image:
          "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Oct",
        duration: "3–4 days",
        rating: "4.8",
        dailyCost: 285000,
        travelCost: 625000,
        activities: ["Elephant viewing", "Kilimanjaro sunrise", "Wetland birding"],
      },
    ],
  },
  {
    id: "south-africa",
    name: "South Africa",
    code: "ZA",
    isoA3: "ZAF",
    isoA2: "ZA",
    tagline: "Coastal cities, wine country & wild reserves",
    longitude: 24,
    latitude: -29,
    language: "English and 11 other official languages",
    currency: "South African rand (ZAR)",
    mainAirport: "Johannesburg (JNB) or Cape Town (CPT)",
    entryNote:
      "Check visitor-visa rules, passport validity and blank-page requirements for your nationality.",
    healthNote:
      "Insurance is recommended; malaria precautions may apply to some north-eastern safari areas.",
    connectivity: "Local SIMs and eSIMs work well in cities; coverage varies in remote reserves.",
    destinations: [
      {
        id: "cape-town",
        countryId: "south-africa",
        name: "Cape Town",
        region: "Western Cape",
        eyebrow: "Mountain & coast",
        description:
          "A design-forward coastal city framed by Table Mountain and Atlantic light.",
        story:
          "Cape Town can hold an entire holiday: mountain walks, beaches, museums, wine country and long coastal drives. Its neighbourhoods are spread out, so transport planning matters.",
        image:
          "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Mar",
        duration: "5–7 days",
        rating: "4.9",
        dailyCost: 190000,
        travelCost: 780000,
        activities: ["Table Mountain", "Cape Peninsula", "Winelands day"],
      },
      {
        id: "kruger",
        countryId: "south-africa",
        name: "Kruger",
        region: "Mpumalanga & Limpopo",
        eyebrow: "Self-drive safari",
        description:
          "A vast reserve with flexible safari styles, rich wildlife and excellent road access.",
        story:
          "Kruger can be experienced through guided lodges or a carefully planned self-drive. Route, gate times and camp locations determine how relaxed the trip feels, so fewer bases are often better.",
        image:
          "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Sep",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 260000,
        travelCost: 840000,
        activities: ["Dawn game drive", "Bush walk", "Rest-camp safari"],
      },
      {
        id: "garden-route",
        countryId: "south-africa",
        name: "Garden Route",
        region: "Western & Eastern Cape",
        eyebrow: "Coastal road trip",
        description:
          "Forests, lagoons, surf towns and a flexible road journey along the southern coast.",
        story:
          "The Garden Route rewards a slower itinerary with two-night stops. Renting a car opens access to forest walks, coastal viewpoints and small towns that are easily missed on a rushed transfer.",
        image:
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Sep — Apr",
        duration: "5–8 days",
        rating: "4.8",
        dailyCost: 175000,
        travelCost: 800000,
        activities: ["Coastal drive", "Tsitsikamma trail", "Lagoon kayaking"],
      },
      {
        id: "drakensberg",
        countryId: "south-africa",
        name: "Drakensberg",
        region: "KwaZulu-Natal",
        eyebrow: "Mountain wilderness",
        description:
          "High escarpments, rock art and memorable day hikes through changing mountain weather.",
        story:
          "The Drakensberg is a landscape for prepared walkers and quiet lodge stays. Routes range from gentle valley walks to serious climbs, so weather and difficulty should shape each day.",
        image:
          "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — May",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 160000,
        travelCost: 820000,
        activities: ["Escarpment hike", "Rock-art guide", "Mountain lodge"],
      },
    ],
  },
  {
    id: "united-arab-emirates",
    name: "United Arab Emirates",
    code: "AE",
    isoA3: "ARE",
    isoA2: "AE",
    tagline: "Desert landscapes, ambitious cities & warm seas",
    longitude: 54,
    latitude: 24,
    language: "Arabic & English",
    currency: "UAE dirham (AED)",
    mainAirport: "Dubai (DXB) or Abu Dhabi (AUH)",
    entryNote:
      "Confirm visa-on-arrival or advance-visa eligibility for your passport before booking.",
    healthNote:
      "Travel insurance is recommended; plan carefully for heat and hydration.",
    connectivity: "Tourist SIMs and eSIMs are readily available at airports.",
    destinations: [
      {
        id: "dubai",
        countryId: "united-arab-emirates",
        name: "Dubai",
        region: "Dubai Emirate",
        eyebrow: "Future city",
        description:
          "Skyline experiences, desert mornings and a remarkably international food culture.",
        story:
          "Dubai is easiest to enjoy when its scale is respected. Group activities by neighbourhood, leave time for transport and balance indoor landmarks with old-city, beach and desert experiences.",
        image:
          "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Mar",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 250000,
        travelCost: 760000,
        activities: ["Old Dubai walk", "Desert morning", "Skyline viewpoint"],
      },
      {
        id: "abu-dhabi",
        countryId: "united-arab-emirates",
        name: "Abu Dhabi",
        region: "Abu Dhabi Emirate",
        eyebrow: "Culture & coast",
        description:
          "Major cultural institutions, calm waterfronts and monumental modern architecture.",
        story:
          "Abu Dhabi has a more measured rhythm than Dubai. The Louvre, Grand Mosque and Corniche can anchor a short city stay, with mangroves and nearby islands adding outdoor time.",
        image:
          "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Mar",
        duration: "3–4 days",
        rating: "4.7",
        dailyCost: 235000,
        travelCost: 780000,
        activities: ["Grand Mosque", "Louvre Abu Dhabi", "Mangrove kayaking"],
      },
      {
        id: "ras-al-khaimah",
        countryId: "united-arab-emirates",
        name: "Ras Al Khaimah",
        region: "Northern Emirates",
        eyebrow: "Mountain adventure",
        description:
          "Rugged peaks, desert camps and quieter beaches within reach of Dubai.",
        story:
          "Ras Al Khaimah offers a useful contrast to the larger cities. Jebel Jais brings cooler mountain air and adventure activities, while coastal resorts make a slower base possible.",
        image:
          "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Oct — Apr",
        duration: "2–4 days",
        rating: "4.6",
        dailyCost: 205000,
        travelCost: 800000,
        activities: ["Jebel Jais drive", "Desert camp", "Coastal day"],
      },
      {
        id: "al-ain",
        countryId: "united-arab-emirates",
        name: "Al Ain",
        region: "Abu Dhabi Emirate",
        eyebrow: "Oasis heritage",
        description:
          "Palm-shaded oases, archaeological sites and mountain views near the Oman border.",
        story:
          "Al Ain is a grounded cultural counterpoint to the coast. Its oasis pathways, forts and Jebel Hafeet views can be explored as a day trip or a quiet overnight stay.",
        image:
          "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Mar",
        duration: "1–2 days",
        rating: "4.5",
        dailyCost: 175000,
        travelCost: 790000,
        activities: ["Oasis walk", "Jebel Hafeet", "Heritage fort"],
      },
    ],
  },
  {
    id: "greece",
    name: "Greece",
    code: "GR",
    isoA3: "GRC",
    isoA2: "GR",
    tagline: "Ancient stories, island light & mountain monasteries",
    longitude: 22,
    latitude: 39,
    language: "Greek",
    currency: "Euro (EUR)",
    mainAirport: "Athens International (ATH)",
    entryNote:
      "Confirm Schengen visa and entry requirements for your nationality before booking.",
    healthNote:
      "Travel insurance is recommended, especially when island-hopping or planning outdoor activities.",
    connectivity: "Local SIMs, eSIMs and reliable Wi-Fi are widely available.",
    destinations: [
      {
        id: "santorini",
        countryId: "greece",
        name: "Santorini",
        region: "Cyclades",
        eyebrow: "Volcanic island",
        description:
          "Cliffside villages, caldera walks and Aegean evenings shaped by extraordinary light.",
        story:
          "Santorini is most rewarding beyond the sunset viewpoint. Walking between villages, visiting vineyards and choosing a quieter base reveal the island’s volcanic character without rushing.",
        image:
          "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 245000,
        travelCost: 1450000,
        activities: ["Caldera walk", "Village sunset", "Volcanic wine tasting"],
      },
      {
        id: "athens",
        countryId: "greece",
        name: "Athens",
        region: "Attica",
        eyebrow: "Ancient city",
        description:
          "Classical landmarks, creative neighbourhoods and food culture beneath the Acropolis.",
        story:
          "Athens works best when the archaeological sites are paired with the city’s contemporary life. Early monument visits leave room for markets, galleries and long evenings in neighbourhood squares.",
        image:
          "https://images.unsplash.com/photo-1555993539-1732b0258235?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Mar — May",
        duration: "3–4 days",
        rating: "4.7",
        dailyCost: 205000,
        travelCost: 1430000,
        activities: ["Acropolis morning", "Agora walk", "Neighbourhood dining"],
      },
      {
        id: "meteora",
        countryId: "greece",
        name: "Meteora",
        region: "Thessaly",
        eyebrow: "Sacred landscape",
        description:
          "Centuries-old monasteries balanced above a dramatic landscape of stone pillars.",
        story:
          "Meteora’s scale becomes clear over two days, when changing light and quieter paths reveal more than a quick tour. Modest clothing and respectful timing matter when entering active monasteries.",
        image:
          "https://images.unsplash.com/photo-1529260830199-42c24126f198?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "2–3 days",
        rating: "4.9",
        dailyCost: 175000,
        travelCost: 1480000,
        activities: ["Monastery circuit", "Sunset viewpoint", "Valley hike"],
      },
      {
        id: "crete",
        countryId: "greece",
        name: "Crete",
        region: "Southern Aegean",
        eyebrow: "Island journey",
        description:
          "Minoan history, mountain villages and beaches that reward a slower road trip.",
        story:
          "Crete is large enough to be a journey of its own. Choosing one or two regions prevents long daily drives and leaves time for archaeological sites, gorges, village food and the coast.",
        image:
          "https://images.unsplash.com/photo-1530841377377-3ff06c0ca713?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Oct",
        duration: "6–9 days",
        rating: "4.8",
        dailyCost: 190000,
        travelCost: 1500000,
        activities: ["Minoan heritage", "Village road trip", "Coastal hiking"],
      },
    ],
  },
  {
    id: "morocco",
    name: "Morocco",
    code: "MA",
    isoA3: "MAR",
    isoA2: "MA",
    tagline: "Medinas, Atlantic air & desert horizons",
    longitude: -7,
    latitude: 32,
    language: "Arabic, Amazigh & French",
    currency: "Moroccan dirham (MAD)",
    mainAirport: "Casablanca (CMN) or Marrakech (RAK)",
    entryNote:
      "Check Morocco’s visa rules for your passport and confirm accommodation details before departure.",
    healthNote:
      "Travel insurance is recommended; plan for sun, hydration and changing desert temperatures.",
    connectivity: "Tourist SIMs are easy to arrange in airports and major cities.",
    destinations: [
      {
        id: "marrakech",
        countryId: "morocco",
        name: "Marrakech",
        region: "Marrakech-Safi",
        eyebrow: "Medina energy",
        description:
          "Courtyard riads, fragrant markets and a historic city built around colour and craft.",
        story:
          "Marrakech can feel intense without a thoughtful rhythm. A central riad, guided first morning and deliberate breaks make the medina easier to understand and far more enjoyable.",
        image:
          "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Mar — May",
        duration: "3–5 days",
        rating: "4.7",
        dailyCost: 150000,
        travelCost: 1050000,
        activities: ["Medina guide", "Riad stay", "Atlas day trip"],
      },
      {
        id: "chefchaouen",
        countryId: "morocco",
        name: "Chefchaouen",
        region: "Rif Mountains",
        eyebrow: "Blue mountain town",
        description:
          "Blue-washed lanes, mountain air and a compact old town made for quiet wandering.",
        story:
          "Chefchaouen is most atmospheric early and late in the day. Staying overnight gives its lanes room to settle after day visitors leave and makes nearby Rif walks easier to arrange.",
        image:
          "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "2–3 days",
        rating: "4.7",
        dailyCost: 115000,
        travelCost: 1100000,
        activities: ["Medina walk", "Rif viewpoint", "Local craft visit"],
      },
      {
        id: "sahara-merzouga",
        countryId: "morocco",
        name: "Merzouga",
        region: "Sahara",
        eyebrow: "Desert horizon",
        description:
          "Sculpted dunes, cold clear nights and a slow desert journey beyond the road.",
        story:
          "A Sahara visit needs more planning than the photographs suggest. Long transfers, temperature shifts and camp quality matter, so a two-night route is calmer than a rushed overnight excursion.",
        image:
          "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Oct — Apr",
        duration: "3–4 days",
        rating: "4.8",
        dailyCost: 170000,
        travelCost: 1130000,
        activities: ["Dune sunset", "Desert camp", "Oasis route"],
      },
      {
        id: "essaouira",
        countryId: "morocco",
        name: "Essaouira",
        region: "Atlantic Coast",
        eyebrow: "Coastal medina",
        description:
          "Sea walls, blue fishing boats and a breezy creative city on the Atlantic.",
        story:
          "Essaouira offers a softer pace after Marrakech. Its compact medina, harbour and wide beach are easy to explore on foot, with wind and seafood defining the daily rhythm.",
        image:
          "https://images.unsplash.com/photo-1489493512598-d08130f49bea?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Oct",
        duration: "2–4 days",
        rating: "4.6",
        dailyCost: 125000,
        travelCost: 1080000,
        activities: ["Harbour walk", "Medina studios", "Atlantic seafood"],
      },
    ],
  },
  {
    id: "thailand",
    name: "Thailand",
    code: "TH",
    isoA3: "THA",
    isoA2: "TH",
    tagline: "Temple cities, tropical coasts & generous food culture",
    longitude: 101,
    latitude: 15,
    language: "Thai",
    currency: "Thai baht (THB)",
    mainAirport: "Bangkok Suvarnabhumi (BKK)",
    entryNote:
      "Confirm Thailand’s visa or visa-exemption rules and any digital arrival requirements before travel.",
    healthNote:
      "Travel insurance is recommended; check regional mosquito and heat guidance for your itinerary.",
    connectivity: "Fast tourist SIMs and eSIMs are widely available at airports and convenience stores.",
    destinations: [
      {
        id: "bangkok",
        countryId: "thailand",
        name: "Bangkok",
        region: "Central Thailand",
        eyebrow: "River metropolis",
        description:
          "Temple mornings, neighbourhood food and a fast-moving city connected by river and rail.",
        story:
          "Bangkok becomes easier when each day stays within one part of the city. River boats and rail reduce traffic time, while early temple visits leave the evenings for food and neighbourhood life.",
        image:
          "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Feb",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 125000,
        travelCost: 1750000,
        activities: ["Temple circuit", "Canal journey", "Night food walk"],
      },
      {
        id: "chiang-mai",
        countryId: "thailand",
        name: "Chiang Mai",
        region: "Northern Thailand",
        eyebrow: "Northern culture",
        description:
          "Mountain temples, craft communities and a calmer city framed by green hills.",
        story:
          "Chiang Mai suits a slower stay with time divided between the old city, nearby mountains and local craft traditions. Ethical wildlife choices and air-quality seasons deserve advance research.",
        image:
          "https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Jan",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 105000,
        travelCost: 1800000,
        activities: ["Mountain temple", "Craft workshop", "Northern food"],
      },
      {
        id: "krabi",
        countryId: "thailand",
        name: "Krabi",
        region: "Andaman Coast",
        eyebrow: "Limestone coast",
        description:
          "Towering karsts, island water and beach bases with easy access to the Andaman Sea.",
        story:
          "Krabi is a useful base for choosing between island days, climbing, quieter beaches and inland nature. Weather and sea conditions should shape the order of activities.",
        image:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Mar",
        duration: "4–7 days",
        rating: "4.8",
        dailyCost: 135000,
        travelCost: 1830000,
        activities: ["Island boat day", "Railay coast", "Mangrove kayaking"],
      },
      {
        id: "ayutthaya",
        countryId: "thailand",
        name: "Ayutthaya",
        region: "Phra Nakhon Si Ayutthaya",
        eyebrow: "Historic capital",
        description:
          "Temple ruins, river landscapes and the remains of a powerful former capital.",
        story:
          "Ayutthaya works as a day trip but becomes calmer with one overnight stay. Cycling between temple areas early or late avoids the strongest heat and makes the historic scale easier to appreciate.",
        image:
          "https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Feb",
        duration: "1–2 days",
        rating: "4.7",
        dailyCost: 90000,
        travelCost: 1760000,
        activities: ["Temple cycling", "River evening", "Historic park"],
      },
    ],
  },
  {
    id: "canada",
    name: "Canada",
    code: "CA",
    isoA3: "CAN",
    isoA2: "CA",
    tagline: "Wild landscapes, creative cities & great road journeys",
    longitude: -106,
    latitude: 56,
    language: "English & French",
    currency: "Canadian dollar (CAD)",
    mainAirport: "Toronto (YYZ), Vancouver (YVR) or Montreal (YUL)",
    entryNote:
      "Confirm visitor-visa or electronic travel authorisation requirements for your passport.",
    healthNote:
      "Travel insurance is strongly recommended; weather and wilderness plans require suitable preparation.",
    connectivity: "Reliable city coverage is common, but service can disappear on remote roads and trails.",
    destinations: [
      {
        id: "banff",
        countryId: "canada",
        name: "Banff & Lake Louise",
        region: "Alberta",
        eyebrow: "Rocky Mountain",
        description:
          "Turquoise lakes, alpine roads and trail systems beneath the Canadian Rockies.",
        story:
          "Banff requires advance planning in peak months. Shuttle reservations, changing mountain weather and realistic driving times matter as much as the list of lakes and trails.",
        image:
          "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Sep",
        duration: "5–7 days",
        rating: "4.9",
        dailyCost: 280000,
        travelCost: 1900000,
        activities: ["Lake Louise", "Icefields drive", "Alpine trail"],
      },
      {
        id: "vancouver",
        countryId: "canada",
        name: "Vancouver",
        region: "British Columbia",
        eyebrow: "Pacific city",
        description:
          "Coastal neighbourhoods, mountain access and an exceptional mix of global food cultures.",
        story:
          "Vancouver balances urban days with immediate outdoor access. Public transport works well in the centre, while nearby mountains, islands and coastal roads reward a longer stay.",
        image:
          "https://images.unsplash.com/photo-1559511260-66a654ae982a?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Sep",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 265000,
        travelCost: 2050000,
        activities: ["Stanley Park", "Granville food", "North Shore day"],
      },
      {
        id: "quebec-city",
        countryId: "canada",
        name: "Québec City",
        region: "Québec",
        eyebrow: "Historic winter city",
        description:
          "Fortified streets, French-speaking culture and a dramatic setting above the St Lawrence.",
        story:
          "Québec City is compact enough for walking but changes character with the season. Winter brings atmosphere and serious cold; warmer months make regional drives and river experiences easier.",
        image:
          "https://images.unsplash.com/photo-1519178614-68673b201f36?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Oct",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 235000,
        travelCost: 1930000,
        activities: ["Old Québec walk", "St Lawrence views", "Regional food"],
      },
      {
        id: "niagara-falls",
        countryId: "canada",
        name: "Niagara Falls",
        region: "Ontario",
        eyebrow: "Water & wine country",
        description:
          "Immense waterfalls, river viewpoints and an easy route into Ontario wine country.",
        story:
          "Niagara is more satisfying when the falls are paired with the gorge, Niagara-on-the-Lake and local wineries. One overnight stay reveals a calmer side after day-tour traffic leaves.",
        image:
          "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Oct",
        duration: "2–3 days",
        rating: "4.7",
        dailyCost: 225000,
        travelCost: 1880000,
        activities: ["Falls boat view", "River trail", "Wine-country drive"],
      },
    ],
  },
  {
    id: "brazil",
    name: "Brazil",
    code: "BR",
    isoA3: "BRA",
    isoA2: "BR",
    tagline: "Ocean cities, living culture & extraordinary nature",
    longitude: -52,
    latitude: -10,
    language: "Portuguese",
    currency: "Brazilian real (BRL)",
    mainAirport: "São Paulo Guarulhos (GRU) or Rio de Janeiro (GIG)",
    entryNote:
      "Confirm Brazil’s visa or electronic-visa rules for your passport and intended travel dates.",
    healthNote:
      "Insurance is recommended; check vaccination and mosquito guidance for the regions you will visit.",
    connectivity: "Local SIMs and eSIMs work well in cities; remote nature regions require offline planning.",
    destinations: [
      {
        id: "rio-de-janeiro",
        countryId: "brazil",
        name: "Rio de Janeiro",
        region: "Rio de Janeiro State",
        eyebrow: "Ocean metropolis",
        description:
          "Mountain viewpoints, long beaches and neighbourhoods shaped by music and movement.",
        story:
          "Rio’s landscape is inseparable from the city experience. A well-located base, planned transport and locally informed safety choices make it easier to connect beaches, viewpoints and cultural districts.",
        image:
          "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Oct",
        duration: "5–7 days",
        rating: "4.8",
        dailyCost: 165000,
        travelCost: 1950000,
        activities: ["Sugarloaf sunrise", "Historic centre", "Beach neighbourhoods"],
      },
      {
        id: "iguacu-falls",
        countryId: "brazil",
        name: "Iguaçu Falls",
        region: "Paraná",
        eyebrow: "Immense waterfalls",
        description:
          "A vast system of waterfalls surrounded by subtropical forest and powerful river mist.",
        story:
          "Iguaçu deserves at least two full days when both the Brazilian and Argentine perspectives are included. Border timing, weather and waterproof preparation can shape the experience.",
        image:
          "https://images.unsplash.com/photo-1521292270410-a8c4d716d518?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Mar — May",
        duration: "2–4 days",
        rating: "4.9",
        dailyCost: 145000,
        travelCost: 2050000,
        activities: ["Falls walkways", "Forest birding", "River experience"],
      },
      {
        id: "salvador-bahia",
        countryId: "brazil",
        name: "Salvador",
        region: "Bahia",
        eyebrow: "Afro-Brazilian heritage",
        description:
          "Colourful historic streets, Atlantic beaches and a culture shaped by music, faith and food.",
        story:
          "Salvador carries layers of Afro-Brazilian history through its architecture, cuisine and living traditions. A thoughtful guide adds important context beyond the city’s visual energy.",
        image:
          "https://images.unsplash.com/photo-1489493512598-d08130f49bea?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Sep — Mar",
        duration: "4–6 days",
        rating: "4.7",
        dailyCost: 135000,
        travelCost: 2000000,
        activities: ["Pelourinho walk", "Bahian food", "Coastal day"],
      },
      {
        id: "amazon-manaus",
        countryId: "brazil",
        name: "Amazon from Manaus",
        region: "Amazonas",
        eyebrow: "Rainforest journey",
        description:
          "Immense rivers, flooded forests and wildlife experiences shaped by expert local guides.",
        story:
          "An Amazon trip depends heavily on the operator, season and lodge location. Responsible guiding, realistic wildlife expectations and light packing create a better experience than an overloaded schedule.",
        image:
          "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Nov",
        duration: "4–7 days",
        rating: "4.8",
        dailyCost: 230000,
        travelCost: 2100000,
        activities: ["River lodge", "Forest guide", "Meeting of the Waters"],
      },
    ],
  },
  {
    id: "spain",
    name: "Spain",
    code: "ES",
    isoA3: "ESP",
    isoA2: "ES",
    tagline: "Artful cities, island coves & late dinners",
    longitude: -3.7,
    latitude: 40.3,
    language: "Spanish; regional languages are also widely used",
    currency: "Euro (EUR)",
    mainAirport: "Madrid (MAD) or Barcelona (BCN)",
    entryNote:
      "Confirm Schengen entry rules, passport validity and any visa requirements for your nationality before booking.",
    healthNote:
      "Travel insurance is recommended; plan for strong summer heat in central and southern regions.",
    connectivity:
      "Local SIMs, eSIMs and reliable public Wi-Fi are widely available in cities and resort areas.",
    destinations: [
      {
        id: "barcelona",
        countryId: "spain",
        name: "Barcelona",
        region: "Catalonia",
        eyebrow: "Architecture by the sea",
        description:
          "Gaudí landmarks, neighbourhood markets and Mediterranean afternoons within one walkable city.",
        story:
          "Barcelona works best when landmark reservations are balanced with unplanned neighbourhood time. Base near a metro line, book major Gaudí sites early and leave space for the waterfront and local markets.",
        image:
          "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 185000,
        travelCost: 1380000,
        activities: ["Gaudí route", "Gothic Quarter", "Mediterranean evening"],
      },
      {
        id: "seville",
        countryId: "spain",
        name: "Seville",
        region: "Andalusia",
        eyebrow: "Courtyards & flamenco",
        description:
          "Orange-scented streets, royal architecture and evenings shaped by tapas and performance.",
        story:
          "Seville is most comfortable outside peak summer. A central base makes the cathedral, Alcázar and riverside easy to combine, while an intimate flamenco performance adds cultural context.",
        image:
          "https://images.unsplash.com/photo-1558642084-fd07fae5282e?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Mar — May",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 150000,
        travelCost: 1450000,
        activities: ["Royal Alcázar", "Santa Cruz walk", "Flamenco evening"],
      },
      {
        id: "granada",
        countryId: "spain",
        name: "Granada",
        region: "Andalusia",
        eyebrow: "Moorish heritage",
        description:
          "The Alhambra, hillside lanes and Sierra Nevada views layered into a compact historic city.",
        story:
          "The Alhambra is the anchor, but Granada becomes memorable through the Albaicín, tea houses and sunset viewpoints. Timed palace tickets should be the first booking you make.",
        image:
          "https://images.unsplash.com/photo-1591801869796-1fddcb83c7fd?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "3–4 days",
        rating: "4.9",
        dailyCost: 135000,
        travelCost: 1470000,
        activities: ["Alhambra visit", "Albaicín lanes", "Mirador sunset"],
      },
      {
        id: "mallorca",
        countryId: "spain",
        name: "Mallorca",
        region: "Balearic Islands",
        eyebrow: "Island coves",
        description:
          "Stone villages, clear-water calas and mountain roads beyond the busiest resort strips.",
        story:
          "Mallorca rewards travellers who look beyond a single beach base. A small car opens the Tramuntana villages and quieter coves, but summer access and parking need advance planning.",
        image:
          "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Jun",
        duration: "5–7 days",
        rating: "4.8",
        dailyCost: 190000,
        travelCost: 1520000,
        activities: ["Cove hopping", "Tramuntana drive", "Palma old town"],
      },
    ],
  },
  {
    id: "egypt",
    name: "Egypt",
    code: "EG",
    isoA3: "EGY",
    isoA2: "EG",
    tagline: "Ancient cities, Nile journeys & desert light",
    longitude: 30.8,
    latitude: 26.8,
    language: "Arabic; English is common in tourism",
    currency: "Egyptian pound (EGP)",
    mainAirport: "Cairo (CAI)",
    entryNote:
      "Check Egypt’s official visa or e-visa rules for your passport and confirm passport validity before travel.",
    healthNote:
      "Travel insurance, careful hydration and sun protection are important, especially on southern and desert itineraries.",
    connectivity:
      "Local SIMs are available at major airports; download maps before Nile and desert excursions.",
    destinations: [
      {
        id: "cairo-giza",
        countryId: "egypt",
        name: "Cairo & Giza",
        region: "Greater Cairo",
        eyebrow: "Ancient capital",
        description:
          "Pyramids, museums and a vast modern city moving around thousands of years of history.",
        story:
          "Cairo needs a realistic pace. Pair the Giza plateau with an expert guide, reserve museum time separately and build generous buffers around the city’s traffic.",
        image:
          "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Oct — Apr",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 130000,
        travelCost: 1050000,
        activities: ["Giza plateau", "Egyptian collections", "Historic Cairo"],
      },
      {
        id: "luxor",
        countryId: "egypt",
        name: "Luxor",
        region: "Upper Egypt",
        eyebrow: "Open-air history",
        description:
          "Temple complexes, royal tombs and Nile mornings across the ancient city of Thebes.",
        story:
          "Luxor is split naturally between the East and West Banks. Early starts help with heat and crowds, while a licensed guide makes the dense history of the temples and tombs far more meaningful.",
        image:
          "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Oct — Mar",
        duration: "3–5 days",
        rating: "4.9",
        dailyCost: 115000,
        travelCost: 1180000,
        activities: ["Valley of the Kings", "Karnak Temple", "Nile felucca"],
      },
      {
        id: "aswan",
        countryId: "egypt",
        name: "Aswan",
        region: "Nile Valley",
        eyebrow: "River calm",
        description:
          "Granite islands, Nubian culture and a gentler rhythm along the southern Nile.",
        story:
          "Aswan creates a slower counterpoint to Cairo and Luxor. Plan time on the river, approach Nubian cultural visits respectfully and treat Abu Simbel as a separate early-start excursion.",
        image:
          "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Oct — Mar",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 120000,
        travelCost: 1220000,
        activities: ["Philae Temple", "Nubian village", "Island felucca"],
      },
      {
        id: "red-sea-egypt",
        countryId: "egypt",
        name: "Red Sea Coast",
        region: "Hurghada",
        eyebrow: "Reef escape",
        description:
          "Clear-water diving, desert horizons and easy recovery days after a heritage route.",
        story:
          "The Red Sea works well as a restorative final stop. Choose operators with clear safety and reef-care standards, and leave enough time between diving and onward flights.",
        image:
          "https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Mar — May",
        duration: "4–6 days",
        rating: "4.7",
        dailyCost: 145000,
        travelCost: 1160000,
        activities: ["Reef snorkelling", "Desert sunset", "Island boat day"],
      },
    ],
  },
  {
    id: "indonesia",
    name: "Indonesia",
    code: "ID",
    isoA3: "IDN",
    isoA2: "ID",
    tagline: "Island rituals, volcanic trails & coral seas",
    longitude: 117.3,
    latitude: -2.2,
    language: "Indonesian; English is common in major visitor areas",
    currency: "Indonesian rupiah (IDR)",
    mainAirport: "Jakarta (CGK) or Bali (DPS)",
    entryNote:
      "Confirm Indonesia’s current visa, visa-on-arrival and passport rules for your nationality before departure.",
    healthNote:
      "Discuss mosquito precautions and travel insurance with a clinician; use reputable operators for water and volcano activities.",
    connectivity:
      "Local SIMs and eSIMs are widely available, though signal can be limited on remote islands.",
    destinations: [
      {
        id: "bali",
        countryId: "indonesia",
        name: "Bali",
        region: "Bali Province",
        eyebrow: "Island culture",
        description:
          "Temple rituals, rice landscapes, surf coasts and creative towns across one varied island.",
        story:
          "Bali feels more coherent when split between two bases. Pair inland culture and landscape with a coastal stay, account for traffic and choose experiences that support local communities.",
        image:
          "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Oct",
        duration: "7–10 days",
        rating: "4.8",
        dailyCost: 125000,
        travelCost: 1780000,
        activities: ["Temple route", "Rice terraces", "Coastal sunset"],
      },
      {
        id: "komodo",
        countryId: "indonesia",
        name: "Komodo",
        region: "East Nusa Tenggara",
        eyebrow: "Wild islands",
        description:
          "Dragon encounters, rugged viewpoints and brilliant water reached from Labuan Bajo.",
        story:
          "Komodo trips depend heavily on boat standards, park rules and weather. Compare safety equipment and itineraries carefully, and follow ranger guidance around wildlife.",
        image:
          "https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "3–5 days",
        rating: "4.9",
        dailyCost: 190000,
        travelCost: 1900000,
        activities: ["Ranger walk", "Padar viewpoint", "Reef snorkelling"],
      },
      {
        id: "yogyakarta",
        countryId: "indonesia",
        name: "Yogyakarta",
        region: "Java",
        eyebrow: "Temple heartland",
        description:
          "Royal heritage, creative neighbourhoods and monumental temples surrounded by volcanic country.",
        story:
          "Yogyakarta is a strong cultural base for Borobudur and Prambanan. Timed temple access, early starts and a local arts or food experience create a fuller visit than a day-trip checklist.",
        image:
          "https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Sep",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 95000,
        travelCost: 1750000,
        activities: ["Borobudur sunrise", "Prambanan", "Batik workshop"],
      },
      {
        id: "raja-ampat",
        countryId: "indonesia",
        name: "Raja Ampat",
        region: "Southwest Papua",
        eyebrow: "Remote marine world",
        description:
          "Limestone islands and exceptional marine biodiversity at the end of a multi-stage journey.",
        story:
          "Raja Ampat requires more planning than most beach trips. Transfers, permits, weather and dive credentials should be confirmed well ahead, with conservation-minded local operators.",
        image:
          "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Oct — Apr",
        duration: "6–10 days",
        rating: "4.9",
        dailyCost: 280000,
        travelCost: 2300000,
        activities: ["Lagoon viewpoint", "Reef expedition", "Island homestay"],
      },
    ],
  },
  {
    id: "australia",
    name: "Australia",
    code: "AU",
    isoA3: "AUS",
    isoA2: "AU",
    tagline: "Harbour cities, ancient Country & reef horizons",
    longitude: 133.8,
    latitude: -25.3,
    language: "English",
    currency: "Australian dollar (AUD)",
    mainAirport: "Sydney (SYD), Melbourne (MEL) or Brisbane (BNE)",
    entryNote:
      "Confirm the correct Australian visa or travel authority for your passport before booking flights.",
    healthNote:
      "Travel insurance and strong sun protection are recommended; distances and seasonal conditions vary significantly.",
    connectivity:
      "Mobile service is reliable in cities but can be limited across remote roads, parks and the Red Centre.",
    destinations: [
      {
        id: "sydney",
        countryId: "australia",
        name: "Sydney",
        region: "New South Wales",
        eyebrow: "Harbour city",
        description:
          "World-known harbour architecture, ocean pools and neighbourhoods connected by ferries.",
        story:
          "Sydney is easiest to understand from the water. Use ferries as part of the itinerary, mix harbour landmarks with coastal walks and stay near a rail or ferry connection.",
        image:
          "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Sep — Nov",
        duration: "5–7 days",
        rating: "4.8",
        dailyCost: 285000,
        travelCost: 2450000,
        activities: ["Harbour ferry", "Coastal walk", "Opera precinct"],
      },
      {
        id: "great-barrier-reef",
        countryId: "australia",
        name: "Great Barrier Reef",
        region: "Queensland",
        eyebrow: "Living reef",
        description:
          "Coral gardens, tropical islands and marine encounters along an immense natural system.",
        story:
          "Choose a gateway based on the experience you want, from Cairns access to island stays. Use accredited reef-conscious operators and build weather flexibility into the plan.",
        image:
          "https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Oct",
        duration: "4–7 days",
        rating: "4.9",
        dailyCost: 320000,
        travelCost: 2600000,
        activities: ["Outer-reef day", "Island stay", "Marine interpretation"],
      },
      {
        id: "uluru-kata-tjuta",
        countryId: "australia",
        name: "Uluru & Kata Tjuta",
        region: "Northern Territory",
        eyebrow: "Ancient Country",
        description:
          "Monumental desert forms and living Anangu culture under expansive Red Centre skies.",
        story:
          "This is a culturally significant landscape, not simply a photo stop. Prioritise Anangu-led interpretation, respect restricted areas and plan walks around heat and daylight.",
        image:
          "https://images.unsplash.com/photo-1529108190281-9a4f620bc2d8?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Sep",
        duration: "3–5 days",
        rating: "4.9",
        dailyCost: 310000,
        travelCost: 2750000,
        activities: ["Cultural walk", "Kata Tjuta trail", "Desert stargazing"],
      },
      {
        id: "tasmania",
        countryId: "australia",
        name: "Tasmania",
        region: "Tasmania",
        eyebrow: "Wild island",
        description:
          "Rugged coast, cool-climate food and wilderness routes anchored by Hobart and Launceston.",
        story:
          "Tasmania is made for a carefully paced road trip. Limit daily driving, prepare for fast weather changes and book popular park walks and remote stays in advance.",
        image:
          "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Dec — Mar",
        duration: "7–12 days",
        rating: "4.8",
        dailyCost: 255000,
        travelCost: 2550000,
        activities: ["Coastal road trip", "Wilderness walk", "Hobart food"],
      },
    ],
  },
  {
    id: "mexico",
    name: "Mexico",
    code: "MX",
    isoA3: "MEX",
    isoA2: "MX",
    tagline: "Living heritage, bold food & Caribbean colour",
    longitude: -102.5,
    latitude: 23.6,
    language: "Spanish; many Indigenous languages are spoken",
    currency: "Mexican peso (MXN)",
    mainAirport: "Mexico City (MEX) or Cancún (CUN)",
    entryNote:
      "Confirm Mexico’s entry, visa and onward-travel requirements for your passport before departure.",
    healthNote:
      "Travel insurance is recommended; use sun and mosquito protection and check local conditions for your route.",
    connectivity:
      "Local SIMs and eSIMs are easy to arrange in cities and resorts; coverage varies in remote areas.",
    destinations: [
      {
        id: "mexico-city",
        countryId: "mexico",
        name: "Mexico City",
        region: "CDMX",
        eyebrow: "Cultural capital",
        description:
          "Museum-rich neighbourhoods, layered history and one of the world’s most exciting food scenes.",
        story:
          "Mexico City is too large for a checklist. Group days by neighbourhood, account for altitude and traffic, and reserve major museums or restaurants while leaving room for markets and parks.",
        image:
          "https://images.unsplash.com/photo-1518659526054-190340b32735?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Mar — May",
        duration: "5–7 days",
        rating: "4.9",
        dailyCost: 150000,
        travelCost: 1900000,
        activities: ["Historic centre", "Museum day", "Neighbourhood food tour"],
      },
      {
        id: "oaxaca",
        countryId: "mexico",
        name: "Oaxaca",
        region: "Oaxaca",
        eyebrow: "Craft & cuisine",
        description:
          "Markets, mezcal traditions, textile villages and ancient sites in a deeply creative region.",
        story:
          "Oaxaca asks for cultural curiosity and time. Combine the city with a responsibly guided village or archaeological excursion, and approach craft and food traditions through their makers.",
        image:
          "https://images.unsplash.com/photo-1568402102990-bc541580b59f?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Oct — Apr",
        duration: "4–7 days",
        rating: "4.9",
        dailyCost: 125000,
        travelCost: 2020000,
        activities: ["Market breakfast", "Monte Albán", "Artisan village"],
      },
      {
        id: "tulum",
        countryId: "mexico",
        name: "Tulum",
        region: "Quintana Roo",
        eyebrow: "Caribbean history",
        description:
          "Coastal Maya ruins, cenotes and turquoise water along the Riviera Maya.",
        story:
          "Tulum benefits from early starts and careful transport planning. Balance the coast with a certified cenote or nature experience, and verify seaweed conditions during warmer months.",
        image:
          "https://images.unsplash.com/photo-1504730655501-24c39ac53f0e?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Apr",
        duration: "4–6 days",
        rating: "4.7",
        dailyCost: 205000,
        travelCost: 1950000,
        activities: ["Coastal ruins", "Cenote swim", "Sian Ka’an day"],
      },
      {
        id: "copper-canyon",
        countryId: "mexico",
        name: "Copper Canyon",
        region: "Chihuahua",
        eyebrow: "Rail adventure",
        description:
          "Immense canyon country, mountain communities and a remarkable railway journey through the north.",
        story:
          "Copper Canyon is a route rather than a single stop. Train classes, seasonal timetables, altitude and overnight towns need advance coordination, ideally with locally informed guidance.",
        image:
          "https://images.unsplash.com/photo-1518638150340-f706e86654de?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Oct — Nov",
        duration: "5–8 days",
        rating: "4.8",
        dailyCost: 165000,
        travelCost: 2150000,
        activities: ["Chepe railway", "Canyon viewpoints", "Community guide"],
      },
    ],
  },
  {
    id: "portugal",
    name: "Portugal",
    code: "PT",
    isoA3: "PRT",
    isoA2: "PT",
    tagline: "Atlantic light, tiled cities & island trails",
    longitude: -8.2,
    latitude: 39.6,
    language: "Portuguese",
    currency: "Euro (EUR)",
    mainAirport: "Lisbon (LIS) or Porto (OPO)",
    entryNote:
      "Check current Schengen entry and visa requirements for your passport before booking.",
    healthNote:
      "Travel insurance is recommended, especially for island hikes and outdoor activities.",
    connectivity: "Fast mobile data, local SIMs and eSIMs are widely available.",
    destinations: [
      {
        id: "lisbon",
        countryId: "portugal",
        name: "Lisbon",
        region: "Lisbon",
        eyebrow: "Hillside capital",
        description:
          "Tiled streets, river light, neighbourhood cafés and viewpoints above the Tagus.",
        story:
          "Lisbon rewards travellers who slow down between its hills. Pair the historic centre with Belém, a neighbourhood evening and a day trip only if your schedule leaves room to wander.",
        image:
          "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Mar — Jun",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 180000,
        travelCost: 1450000,
        activities: ["Alfama walk", "Belém morning", "Tagus sunset"],
      },
      {
        id: "porto",
        countryId: "portugal",
        name: "Porto",
        region: "Northern Portugal",
        eyebrow: "Riverside character",
        description:
          "Steep lanes, blue-tiled halls and golden evenings beside the Douro.",
        story:
          "Porto is compact but layered. Cross the river for cellar visits, explore beyond Ribeira and leave time for a rail or boat journey into the Douro Valley.",
        image:
          "https://images.unsplash.com/photo-1555881400-69f1f1b6c021?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Oct",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 165000,
        travelCost: 1510000,
        activities: ["Ribeira evening", "Douro day trip", "Tile architecture"],
      },
      {
        id: "madeira",
        countryId: "portugal",
        name: "Madeira",
        region: "Madeira",
        eyebrow: "Island adventure",
        description:
          "Volcanic peaks, levada trails and dramatic Atlantic viewpoints.",
        story:
          "Madeira combines comfortable island stays with serious mountain terrain. Weather changes quickly at altitude, so build flexibility into hiking days and use local guidance for exposed routes.",
        image:
          "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Oct",
        duration: "5–7 days",
        rating: "4.9",
        dailyCost: 195000,
        travelCost: 1680000,
        activities: ["Levada hike", "Pico sunrise", "Funchal market"],
      },
      {
        id: "algarve",
        countryId: "portugal",
        name: "The Algarve",
        region: "Southern Portugal",
        eyebrow: "Atlantic coast",
        description:
          "Honey-coloured cliffs, sea caves and quieter fishing towns beyond the resorts.",
        story:
          "The Algarve is best explored as a coastline rather than one beach. Early boat trips, cliff walks and smaller inland towns make a more balanced journey.",
        image:
          "https://images.unsplash.com/photo-1525968561557-b3d3c823fee2?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Oct",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 185000,
        travelCost: 1530000,
        activities: ["Coastal trail", "Sea-cave boat", "Old-town dinner"],
      },
    ],
  },
  {
    id: "turkiye",
    name: "Türkiye",
    code: "TR",
    isoA3: "TUR",
    isoA2: "TR",
    tagline: "Ancient routes, layered cities & surreal valleys",
    longitude: 35.2,
    latitude: 39,
    language: "Turkish",
    currency: "Turkish lira (TRY)",
    mainAirport: "Istanbul (IST) or Sabiha Gökçen (SAW)",
    entryNote:
      "Confirm Türkiye’s current visa or e-visa rules for your nationality before travel.",
    healthNote:
      "Carry travel insurance and prepare for heat and uneven terrain at archaeological sites.",
    connectivity: "Local SIMs and eSIMs are easy to arrange in major gateways.",
    destinations: [
      {
        id: "istanbul",
        countryId: "turkiye",
        name: "Istanbul",
        region: "Marmara",
        eyebrow: "Two-continent city",
        description:
          "Domes, ferries, bazaars and neighbourhood life across Europe and Asia.",
        story:
          "Istanbul becomes manageable when divided by neighbourhood and shoreline. Combine the historic peninsula with a Bosphorus crossing and time on the Asian side.",
        image:
          "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 150000,
        travelCost: 1250000,
        activities: ["Old city walk", "Bosphorus ferry", "Kadıköy food trail"],
      },
      {
        id: "cappadocia",
        countryId: "turkiye",
        name: "Cappadocia",
        region: "Central Anatolia",
        eyebrow: "Surreal landscape",
        description:
          "Rock-cut valleys, cave settlements and sunrise skies filled with balloons.",
        story:
          "Cappadocia is more than its famous sunrise. Guided valley walks and underground cities reveal the landscape’s human history; balloon flights always depend on safe weather.",
        image:
          "https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "3–4 days",
        rating: "4.9",
        dailyCost: 175000,
        travelCost: 1390000,
        activities: ["Valley hike", "Underground city", "Sunrise viewpoint"],
      },
      {
        id: "ephesus",
        countryId: "turkiye",
        name: "Ephesus",
        region: "İzmir Province",
        eyebrow: "Classical world",
        description:
          "Monumental streets and remarkably preserved ruins near the Aegean coast.",
        story:
          "Ephesus is most rewarding with an early start and a guide who can bring the ancient city’s civic and domestic life into focus.",
        image:
          "https://images.unsplash.com/photo-1602001375424-21bcd81a7f70?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — May",
        duration: "2–3 days",
        rating: "4.8",
        dailyCost: 130000,
        travelCost: 1380000,
        activities: ["Ancient city tour", "Terrace houses", "Şirince visit"],
      },
      {
        id: "antalya",
        countryId: "turkiye",
        name: "Antalya",
        region: "Mediterranean Coast",
        eyebrow: "Coast & antiquity",
        description:
          "Turquoise coves, old-town lanes and ancient theatres beside the sea.",
        story:
          "Antalya works as both a city break and a base for the wider coast. Balance beach time with Kaleiçi and one carefully chosen archaeological day trip.",
        image:
          "https://images.unsplash.com/photo-1602001375424-21bcd81a7f70?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "4–6 days",
        rating: "4.7",
        dailyCost: 145000,
        travelCost: 1350000,
        activities: ["Kaleiçi walk", "Coastal boat", "Aspendos day trip"],
      },
    ],
  },
  {
    id: "tanzania",
    name: "Tanzania",
    code: "TZ",
    isoA3: "TZA",
    isoA2: "TZ",
    tagline: "Great migrations, volcanic heights & island calm",
    longitude: 34.9,
    latitude: -6.4,
    language: "Swahili and English",
    currency: "Tanzanian shilling (TZS)",
    mainAirport: "Dar es Salaam (DAR), Kilimanjaro (JRO) or Zanzibar (ZNZ)",
    entryNote:
      "Check current visa, passport and onward-travel requirements for your nationality.",
    healthNote:
      "Seek current advice on malaria, yellow fever documentation and altitude before travel.",
    connectivity: "Local SIMs are widely available; coverage is limited in remote parks.",
    destinations: [
      {
        id: "serengeti",
        countryId: "tanzania",
        name: "Serengeti",
        region: "Northern Tanzania",
        eyebrow: "Wildlife epic",
        description:
          "Immense plains, big-cat country and seasonal wildlife movements on a dramatic scale.",
        story:
          "The Serengeti changes with the seasons. Choose the park region and camp around the wildlife pattern you hope to see, while allowing enough time for unhurried drives.",
        image:
          "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Oct",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 390000,
        travelCost: 1180000,
        activities: ["Guided game drives", "Sunrise safari", "Conservation talk"],
      },
      {
        id: "zanzibar",
        countryId: "tanzania",
        name: "Zanzibar",
        region: "Zanzibar Archipelago",
        eyebrow: "Indian Ocean",
        description:
          "Coral beaches, spice history and the layered lanes of Stone Town.",
        story:
          "Zanzibar is strongest when beach time is paired with its cultural context. Stay in Stone Town before moving to the coast, and choose marine activities with responsible operators.",
        image:
          "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Oct",
        duration: "5–8 days",
        rating: "4.8",
        dailyCost: 205000,
        travelCost: 1050000,
        activities: ["Stone Town walk", "Spice farm", "Reef day"],
      },
      {
        id: "kilimanjaro",
        countryId: "tanzania",
        name: "Mount Kilimanjaro",
        region: "Kilimanjaro",
        eyebrow: "High-altitude trek",
        description:
          "A multi-day ascent through rainforest, alpine desert and glacial summit terrain.",
        story:
          "Kilimanjaro requires preparation, acclimatisation and a licensed guiding team. A longer route generally provides a better adjustment to altitude than a rushed itinerary.",
        image:
          "https://images.unsplash.com/photo-1609198092458-38a293c7ac4b?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jan — Mar",
        duration: "7–10 days",
        rating: "4.9",
        dailyCost: 420000,
        travelCost: 1200000,
        activities: ["Guided ascent", "Acclimatisation", "Moshi recovery"],
      },
      {
        id: "ngorongoro",
        countryId: "tanzania",
        name: "Ngorongoro",
        region: "Arusha Region",
        eyebrow: "Crater wilderness",
        description:
          "A vast volcanic caldera sheltering dense wildlife and sweeping highland views.",
        story:
          "Ngorongoro works beautifully as part of a northern circuit. Early descent times reduce congestion, while highland stays add cultural and landscape context.",
        image:
          "https://images.unsplash.com/photo-1535338454770-8be927b5a00b?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Jun — Oct",
        duration: "2–3 days",
        rating: "4.9",
        dailyCost: 365000,
        travelCost: 1160000,
        activities: ["Crater drive", "Highland viewpoint", "Local guide"],
      },
    ],
  },
  {
    id: "south-korea",
    name: "South Korea",
    code: "KR",
    isoA3: "KOR",
    isoA2: "KR",
    tagline: "Night markets, mountain temples & island horizons",
    longitude: 127.8,
    latitude: 36.4,
    language: "Korean",
    currency: "South Korean won (KRW)",
    mainAirport: "Seoul Incheon (ICN)",
    entryNote:
      "Check current visa or electronic travel-authorisation rules for your passport.",
    healthNote:
      "Travel insurance is recommended; seasonal air quality may affect sensitive travellers.",
    connectivity: "Excellent public Wi-Fi, local SIMs and eSIM coverage nationwide.",
    destinations: [
      {
        id: "seoul",
        countryId: "south-korea",
        name: "Seoul",
        region: "Seoul",
        eyebrow: "Future meets tradition",
        description:
          "Royal palaces, design districts, mountain trails and food streets that run late.",
        story:
          "Seoul is best planned by neighbourhood. Pair a palace morning with nearby historic lanes, then use the city’s excellent metro for a contrasting contemporary district.",
        image:
          "https://images.unsplash.com/photo-1538485399081-7c8974e37e18?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — May",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 190000,
        travelCost: 1880000,
        activities: ["Palace circuit", "Market dinner", "Han River evening"],
      },
      {
        id: "busan",
        countryId: "south-korea",
        name: "Busan",
        region: "Busan",
        eyebrow: "Coastal city",
        description:
          "Beaches, hillside neighbourhoods, seafood markets and temples above the sea.",
        story:
          "Busan has several centres rather than one. Group the coast, markets and hillside communities into separate days to avoid spending the trip in transit.",
        image:
          "https://images.unsplash.com/photo-1578469645742-46cae010e5d4?auto=format&fit=crop&w=1400&q=85",
        bestTime: "May — Oct",
        duration: "3–5 days",
        rating: "4.8",
        dailyCost: 165000,
        travelCost: 1920000,
        activities: ["Haedong temple", "Seafood market", "Coastal train"],
      },
      {
        id: "jeju",
        countryId: "south-korea",
        name: "Jeju Island",
        region: "Jeju",
        eyebrow: "Volcanic island",
        description:
          "Lava coastlines, waterfalls, forest paths and Korea’s highest mountain.",
        story:
          "Jeju’s sights are spread across the island. Choose a coast as a base, check trail conditions and allow weather flexibility for Hallasan.",
        image:
          "https://images.unsplash.com/photo-1578469645742-46cae010e5d4?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — Jun",
        duration: "4–6 days",
        rating: "4.8",
        dailyCost: 180000,
        travelCost: 1990000,
        activities: ["Hallasan trail", "Olle walk", "Waterfall circuit"],
      },
      {
        id: "gyeongju",
        countryId: "south-korea",
        name: "Gyeongju",
        region: "North Gyeongsang",
        eyebrow: "Ancient capital",
        description:
          "Royal tombs, temple landscapes and centuries of Silla history.",
        story:
          "Gyeongju’s heritage is woven into the modern city. A bicycle or guided route connects central tombs, museums and evening-lit historic areas.",
        image:
          "https://images.unsplash.com/photo-1538669715315-155098f0fb1d?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Apr — May",
        duration: "2–3 days",
        rating: "4.8",
        dailyCost: 145000,
        travelCost: 1910000,
        activities: ["Tumuli park", "Bulguksa visit", "Night heritage walk"],
      },
    ],
  },
  {
    id: "new-zealand",
    name: "New Zealand",
    code: "NZ",
    isoA3: "NZL",
    isoA2: "NZ",
    tagline: "Fiords, geothermal valleys & cinematic roads",
    longitude: 172.5,
    latitude: -41.2,
    language: "English and Māori",
    currency: "New Zealand dollar (NZD)",
    mainAirport: "Auckland (AKL) or Christchurch (CHC)",
    entryNote:
      "Check current visa or NZeTA rules and onward-travel requirements before departure.",
    healthNote:
      "Travel insurance is strongly recommended for hiking, driving and adventure activities.",
    connectivity: "Reliable in towns and cities; coverage can be limited on remote roads and trails.",
    destinations: [
      {
        id: "auckland",
        countryId: "new-zealand",
        name: "Auckland",
        region: "North Island",
        eyebrow: "Harbour gateway",
        description:
          "Volcanic viewpoints, island vineyards and a city shaped by two harbours.",
        story:
          "Auckland makes a flexible arrival point. Use ferries to reach islands and waterfront neighbourhoods, then continue south once you have adjusted to the journey.",
        image:
          "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Apr",
        duration: "3–4 days",
        rating: "4.7",
        dailyCost: 245000,
        travelCost: 2450000,
        activities: ["Harbour ferry", "Volcanic summit", "Waiheke day"],
      },
      {
        id: "rotorua",
        countryId: "new-zealand",
        name: "Rotorua",
        region: "Bay of Plenty",
        eyebrow: "Geothermal heart",
        description:
          "Steaming valleys, forest trails and Māori cultural experiences.",
        story:
          "Rotorua brings landscape and living culture together. Choose community-led cultural experiences and balance geothermal sites with the surrounding lakes and forest.",
        image:
          "https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Apr",
        duration: "3–4 days",
        rating: "4.8",
        dailyCost: 230000,
        travelCost: 2490000,
        activities: ["Geothermal valley", "Cultural evening", "Redwoods trail"],
      },
      {
        id: "queenstown",
        countryId: "new-zealand",
        name: "Queenstown",
        region: "Otago",
        eyebrow: "Alpine energy",
        description:
          "A lakeside mountain base for scenic roads, hikes and carefully chosen adventures.",
        story:
          "Queenstown can be energetic or unhurried. Reserve weather-dependent activities early, but leave space for lakeside walks and a day exploring nearby valleys.",
        image:
          "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Dec — Mar",
        duration: "4–6 days",
        rating: "4.9",
        dailyCost: 285000,
        travelCost: 2570000,
        activities: ["Lake cruise", "Alpine hike", "Glenorchy drive"],
      },
      {
        id: "milford-sound",
        countryId: "new-zealand",
        name: "Milford Sound",
        region: "Fiordland",
        eyebrow: "Fiord wilderness",
        description:
          "Rain-fed waterfalls, sheer mountain walls and dark water deep in Fiordland.",
        story:
          "Milford Sound is a full journey, not a quick stop. Stay nearby where possible, prepare for rain and choose a smaller cruise or guided paddle for a quieter view of the fiord.",
        image:
          "https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=1400&q=85",
        bestTime: "Nov — Mar",
        duration: "2–3 days",
        rating: "4.9",
        dailyCost: 275000,
        travelCost: 2590000,
        activities: ["Fiord cruise", "Rainforest walk", "Scenic road"],
      },
    ],
  },
];

for (const country of countries) {
  const extras = extraDestinationSeeds[country.id] ?? [];
  const averageDailyCost = Math.round(
    country.destinations.reduce(
      (total, destination) => total + destination.dailyCost,
      0,
    ) / country.destinations.length,
  );
  const averageTravelCost = Math.round(
    country.destinations.reduce(
      (total, destination) => total + destination.travelCost,
      0,
    ) / country.destinations.length,
  );

  country.destinations.push(
    ...extras.map(
      (
        [
          id,
          name,
          region,
          theme,
          description,
          bestTime,
          duration,
          activities,
        ],
        index,
      ): Destination => ({
        id,
        countryId: country.id,
        name,
        region,
        eyebrow: {
          city: "City discovery",
          heritage: "Living heritage",
          coast: "Coastal escape",
          mountain: "Highland adventure",
          wildlife: "Wildlife encounter",
          desert: "Desert journey",
          island: "Island escape",
          nature: "Nature immersion",
        }[theme],
        description,
        story: `${name} adds ${description.charAt(0).toLowerCase()}${description.slice(1)} to a wider ${country.name} journey. Allow ${duration} so the experience is not reduced to a rushed stop, and confirm seasonal conditions and locally guided options before you go.`,
        image: `/api/destination-image/${id}?v=10`,
        bestTime,
        duration,
        rating: (4.7 + (index % 3) * 0.1).toFixed(1),
        dailyCost: Math.round(averageDailyCost * (0.82 + index * 0.055)),
        travelCost: averageTravelCost,
        activities,
      }),
    ),
  );
}

for (const country of countries) {
  for (const destination of country.destinations) {
    destination.image = `/api/destination-image/${destination.id}?v=10`;
  }
}

export const countriesByIso = new Map(
  countries.map((country) => [country.isoA3, country]),
);

export const destinations = countries.flatMap((country) => country.destinations);

export function getDestination(id: string) {
  return destinations.find((destination) => destination.id === id);
}

export function getCountry(id: string) {
  return countries.find((country) => country.id === id);
}
