import { readFile, writeFile } from "node:fs/promises";

const catalogue = JSON.parse(await readFile(new URL("../app/catalogue.json", import.meta.url), "utf8"));
const destinations = new Map(catalogue.flatMap(country => country.destinations.map(place => [place.id, place])));

const titleOverrides = {
  "gurara-falls": "Gurara Falls",
  "gashaka-gumti": "Gashaka Gumti National Park",
  "idane-hills": "Idanre Hill",
  "hiroshima-miyajima": "Itsukushima",
  kanazawa: "Kanazawa",
  nikko: "Nikkō",
  "french-riviera": "French Riviera",
  "loire-valley": "Loire Valley",
  "hells-gate": "Hell's Gate National Park",
  tsavo: "Tsavo East National Park",
  "lake-nakuru": "Lake Nakuru National Park",
  "mount-kenya": "Mount Kenya",
  samburu: "Samburu National Reserve",
  "johannesburg-soweto": "Soweto",
  isimangaliso: "iSimangaliso Wetland Park",
  "blyde-river-canyon": "Blyde River Canyon",
  addo: "Addo Elephant National Park",
  "liwa-oasis": "Liwa Oasis",
  "agadir-taghazout": "Taghazout",
  ouarzazate: "Aït Benhaddou",
  "khao-sok": "Khao Sok National Park",
  "chiang-rai": "Chiang Rai",
  "koh-samui": "Ko Samui",
  "nova-scotia": "Nova Scotia",
  "vancouver-island": "Vancouver Island",
  jasper: "Jasper National Park",
  yukon: "Yukon",
  "prince-edward-island": "Prince Edward Island",
  "chapada-diamantina": "Chapada Diamantina National Park",
  "lencois-maranhenses": "Lençóis Maranhenses National Park",
  "recife-olinda": "Olinda",
  florianopolis: "Florianópolis",
  "san-sebastian": "San Sebastián",
  "canary-islands": "Canary Islands",
  "santiago-compostela": "Santiago de Compostela",
  "saqqara-dahshur": "Dahshur",
  "siwa-oasis": "Siwa Oasis",
  fayoum: "Faiyum",
  "white-desert": "White Desert National Park",
  "tana-toraja": "Tana Toraja Regency",
  "gili-islands": "Gili Islands",
  bromo: "Mount Bromo",
  "blue-mountains": "Blue Mountains (New South Wales)",
  daintree: "Daintree Rainforest",
  "kangaroo-island": "Kangaroo Island",
  kakadu: "Kakadu National Park",
  "chichen-itza": "Chichen Itza",
  "san-miguel": "San Miguel de Allende",
  "baja-california": "Baja California Sur",
  azores: "Azores",
  "douro-valley": "Douro",
  "peneda-geres": "Peneda-Gerês National Park",
  "black-sea-turkiye": "Black Sea Region",
  gallipoli: "Gallipoli peninsula",
  tarangire: "Tarangire National Park",
  "lake-manyara": "Lake Manyara National Park",
  ruaha: "Ruaha National Park",
  nyerere: "Nyerere National Park",
  "mafia-island": "Mafia Island",
  seoraksan: "Seoraksan",
  suwon: "Suwon",
  suncheon: "Suncheon",
  gangneung: "Gangneung",
  boseong: "Boseong County",
  "abel-tasman": "Abel Tasman National Park",
  tongariro: "Tongariro National Park",
  "bay-of-islands": "Bay of Islands",
  waitomo: "Waitomo Glowworm Caves",
};

const unsuitableImage =
  /(BMNG|location[_ -]?map|locator|flag|coat[_ -]?of[_ -]?arms|logo|montage|collage|composite|contact[_ -]?sheet|photo[_ -]?grid|image[_ -]?grid|gallery|multiple[_ -]?views?|panels?|comparison|before[_ -]?and[_ -]?after|diagram|infographic|annotated|poster|brochure|et[_ -]?al|zoosystematics|taxonomy|holotype|specimen|journal|scientific[_ -]?plate|figure[_ -]?\d+|satellite[_ -]?image|scan|\.svg$|\.pdf$|\.djvu$)/i;

const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .toLowerCase();

const ignoredWords = new Set([
  "the",
  "and",
  "city",
  "island",
  "islands",
  "valley",
  "national",
  "park",
  "region",
]);

const matchesDestination = (title, destinationName) => {
  const titleWords = new Set(normalize(title).split(" "));
  const destinationWords = normalize(destinationName)
    .split(" ")
    .filter((word) => word.length > 3 && !ignoredWords.has(word));

  return (
    destinationWords.length === 0 ||
    destinationWords.some((word) => titleWords.has(word))
  );
};

const entries = [...destinations.values()].map((destination) => ({
  ...destination,
  title:
    titleOverrides[destination.id] ??
    destination.name.split("&").at(-1)?.trim() ??
    destination.name,
}));
const manifest = {};

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

async function fetchBatch(batch) {
  const parameters = new URLSearchParams({
    action: "query",
    titles: batch.map((entry) => entry.title).join("|"),
    redirects: "1",
    prop: "pageimages",
    piprop: "name|thumbnail",
    pithumbsize: "1400",
    format: "json",
    origin: "*",
  });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(
      `https://en.wikipedia.org/w/api.php?${parameters.toString()}`,
      { headers: { "User-Agent": "YourTour/1.0 (image manifest refresh)" } },
    );
    if (response.ok) return response.json();
    await wait(500 + attempt * 750);
  }

  return {};
}

for (let index = 0; index < entries.length; index += 40) {
  const batch = entries.slice(index, index + 40);
  const payload = await fetchBatch(batch);
  const aliases = new Map();

  for (const entry of payload.query?.normalized ?? []) {
    aliases.set(normalize(entry.from), entry.to);
  }
  for (const entry of payload.query?.redirects ?? []) {
    aliases.set(normalize(entry.from), entry.to);
  }

  const pages = Object.values(payload.query?.pages ?? {});
  for (const destination of batch) {
    let resolvedTitle =
      aliases.get(normalize(destination.title)) ?? destination.title;
    resolvedTitle = aliases.get(normalize(resolvedTitle)) ?? resolvedTitle;
    const page = pages.find(
      (candidate) => normalize(candidate.title ?? "") === normalize(resolvedTitle),
    );
    const imageName = page?.pageimage ?? "";
    const thumbnail = page?.thumbnail;
    const ratio =
      thumbnail?.height > 0 ? thumbnail.width / thumbnail.height : 0;

    if (
      thumbnail?.source &&
      /\.jpe?g$/i.test(imageName) &&
      !unsuitableImage.test(imageName) &&
      ratio >= 1.15 &&
      ratio <= 2.35
    ) {
      manifest[destination.id] = thumbnail.source;
    }
  }

  await wait(450);
}

const unresolvedEntries = entries.filter((entry) => !manifest[entry.id]);

for (const [index, destination] of unresolvedEntries.entries()) {
  const parameters = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `"${destination.title}" travel landscape filetype:bitmap -montage -collage -diagram -map`,
    gsrnamespace: "6",
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url|size|mime",
    iiurlwidth: "1400",
    format: "json",
    origin: "*",
  });
  let pages = [];

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(
      `https://commons.wikimedia.org/w/api.php?${parameters.toString()}`,
      { headers: { "User-Agent": "YourTour/1.0 (image manifest refresh)" } },
    );
    if (response.ok) {
      const payload = await response.json();
      pages = Object.values(payload.query?.pages ?? {}).sort(
        (left, right) =>
          (left.index ?? Number.MAX_SAFE_INTEGER) -
          (right.index ?? Number.MAX_SAFE_INTEGER),
      );
      break;
    }
    await wait(700 + attempt * 900);
  }

  const match = pages.find((page) => {
    const info = page.imageinfo?.[0];
    const ratio = info?.height > 0 ? info.width / info.height : 0;
    return (
      info?.mime === "image/jpeg" &&
      info.width >= 900 &&
      info.height >= 500 &&
      ratio >= 1.15 &&
      ratio <= 2.35 &&
      !unsuitableImage.test(page.title ?? "") &&
      matchesDestination(page.title ?? "", destination.name)
    );
  });
  const imageUrl = match?.imageinfo?.[0]?.thumburl ?? match?.imageinfo?.[0]?.url;
  if (imageUrl) manifest[destination.id] = imageUrl;

  if ((index + 1) % 10 === 0) {
    console.log(`Reviewed ${index + 1} of ${unresolvedEntries.length} remaining destinations.`);
  }
  await wait(700);
}

// A search result is only a candidate. Never overwrite the reviewed catalogue.
await writeFile(new URL("../destination-photo-candidates.json", import.meta.url), JSON.stringify(manifest, null, 2));
console.log("Saved candidate photos for visual review in destination-photo-candidates.json");
