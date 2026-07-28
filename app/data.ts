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
];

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
