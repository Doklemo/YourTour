import {
  extraDestinationSeeds,
  themeImages,
  type DestinationTheme,
  type ExtraDestinationSeed,
} from "../../../extra-destinations";
import { countries } from "../../../data";

const countrySearchNames: Record<string, string> = {
  nigeria: "Nigeria",
  italy: "Italy",
  japan: "Japan",
  france: "France",
  kenya: "Kenya",
  "south-africa": "South Africa",
  "united-arab-emirates": "United Arab Emirates",
  greece: "Greece",
  morocco: "Morocco",
  thailand: "Thailand",
  canada: "Canada",
  brazil: "Brazil",
  spain: "Spain",
  egypt: "Egypt",
  indonesia: "Indonesia",
  australia: "Australia",
  mexico: "Mexico",
  portugal: "Portugal",
  turkiye: "Türkiye",
  tanzania: "Tanzania",
  "south-korea": "South Korea",
  "new-zealand": "New Zealand",
};

type ImageDestination = {
  id: string;
  name: string;
  region: string;
  country: string;
  theme: DestinationTheme;
};

const imageDestinations = new Map<string, ImageDestination>();

for (const [countryId, seeds] of Object.entries(extraDestinationSeeds)) {
  for (const seed of seeds) {
    const [id, name, region, theme] = seed as ExtraDestinationSeed;
    imageDestinations.set(id, {
      id,
      name,
      region,
      theme,
      country: countrySearchNames[countryId] ?? countryId,
    });
  }
}

const inferTheme = (eyebrow: string): DestinationTheme => {
  const value = eyebrow.toLowerCase();
  if (/wildlife|safari/.test(value)) return "wildlife";
  if (/desert|oasis/.test(value)) return "desert";
  if (/island/.test(value)) return "island";
  if (/coast|beach|sea|river/.test(value)) return "coast";
  if (/mountain|highland|alpine|volcan/.test(value)) return "mountain";
  if (/heritage|history|ancient|temple|culture/.test(value)) return "heritage";
  if (/nature|forest|lake|landscape/.test(value)) return "nature";
  return "city";
};

for (const country of countries) {
  for (const destination of country.destinations) {
    imageDestinations.set(destination.id, {
      id: destination.id,
      name: destination.name,
      region: destination.region,
      theme:
        imageDestinations.get(destination.id)?.theme ??
        inferTheme(destination.eyebrow),
      country: country.name,
    });
  }
}

type CommonsPage = {
  index?: number;
  title?: string;
  pageimage?: string;
  thumbnail?: {
    source?: string;
  };
  imageinfo?: Array<{
    width?: number;
    height?: number;
    mime?: string;
    thumburl?: string;
    url?: string;
    extmetadata?: Record<string, { value?: string }>;
  }>;
};

const unsuitablePage = /(disambiguation|list of|flag|map|administrative division)/i;
const unsuitableImage =
  /(BMNG|location[_ -]?map|locator|flag|coat[_ -]?of[_ -]?arms|logo|montage|collage|composite|contact[_ -]?sheet|photo[_ -]?grid|image[_ -]?grid|gallery|multiple[_ -]?views?|panels?|comparison|before[_ -]?and[_ -]?after|diagram|infographic|annotated|poster|brochure|\.svg(?:\/|$)|\.pdf(?:\/|$)|\.djvu(?:\/|$))/i;

const imageOverrides: Record<string, string> = {
  "douro-valley":
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/The_Douro_Valley_vineyards.jpg?width=1400",
};

const stripMarkup = (value = "") =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const normalizedWords = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .match(/[a-z0-9]+/g) ?? [];

const matchesDestination = (title: string, destinationName: string) => {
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
  const titleWords = new Set(normalizedWords(title));
  const destinationWords = normalizedWords(destinationName).filter(
    (word) => word.length > 3 && !ignoredWords.has(word),
  );

  return (
    destinationWords.length === 0 ||
    destinationWords.some((word) => titleWords.has(word))
  );
};

const isSinglePhotograph = (page: CommonsPage) => {
  const info = page.imageinfo?.[0];
  const metadataText = Object.values(info?.extmetadata ?? {})
    .map((entry) => stripMarkup(entry.value))
    .join(" ");
  const inspectionText = `${page.title ?? ""} ${metadataText}`;
  const width = info?.width ?? 0;
  const height = info?.height ?? 0;
  const ratio = height ? width / height : 0;

  return (
    !!info &&
    info.mime === "image/jpeg" &&
    width >= 900 &&
    height >= 500 &&
    ratio >= 1.15 &&
    ratio <= 2.35 &&
    !unsuitableImage.test(inspectionText)
  );
};

const pageTitleOverrides: Record<string, string> = {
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

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> | { slug: string } },
) {
  const { slug } = await Promise.resolve(context.params);
  const destination = imageDestinations.get(slug);

  if (!destination) {
    return new Response("Unknown destination", { status: 404 });
  }

  try {
    const imageOverride = imageOverrides[destination.id];
    if (imageOverride) {
      return new Response(null, {
        status: 307,
        headers: {
          Location: imageOverride,
          "Cache-Control": "public, max-age=2592000, s-maxage=31536000",
        },
      });
    }

    const primaryName =
      destination.name.split("&").at(-1)?.trim() ?? destination.name;
    const directTitle = pageTitleOverrides[destination.id] ?? primaryName;
    const directParameters = new URLSearchParams({
      action: "query",
      titles: directTitle,
      redirects: "1",
      prop: "pageimages",
      piprop: "name|thumbnail",
      pithumbsize: "1400",
      format: "json",
      origin: "*",
    });
    const directResponse = await fetch(
      `https://en.wikipedia.org/w/api.php?${directParameters.toString()}`,
      {
        headers: {
          "User-Agent": "YourTour/1.0 (destination imagery)",
        },
        cf: {
          cacheEverything: true,
          cacheTtl: 604800,
        },
      } as RequestInit,
    );
    let imageUrl: string | undefined;

    if (directResponse.ok) {
      const directPayload = (await directResponse.json()) as {
        query?: { pages?: Record<string, CommonsPage> };
      };
      const directPage = Object.values(
        directPayload.query?.pages ?? {},
      )[0];
      const candidate = directPage?.thumbnail?.source;
      if (
        candidate &&
        /\.(jpe?g|png|webp)$/i.test(candidate) &&
        !unsuitableImage.test(
          `${candidate} ${directPage?.pageimage ?? ""}`,
        )
      ) {
        imageUrl = candidate;
      }
    }

    const landscapeHint =
      destination.theme === "city"
        ? "city"
        : destination.theme === "heritage"
          ? "tourism heritage"
          : "landscape travel";
    const searches = [
      `"${destination.name}" ${destination.country} ${landscapeHint}`,
      `"${primaryName}" ${destination.region} ${destination.country}`,
    ];
    for (const search of imageUrl ? [] : searches) {
      const parameters = new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: search,
        gsrnamespace: "6",
        gsrlimit: "20",
        prop: "imageinfo",
        iiprop: "url|size|mime",
        iiurlwidth: "1400",
        format: "json",
        origin: "*",
      });
      const response = await fetch(
        `https://commons.wikimedia.org/w/api.php?${parameters.toString()}`,
        {
          headers: {
            "User-Agent": "YourTour/1.0 (destination imagery)",
          },
          cf: {
            cacheEverything: true,
            cacheTtl: 604800,
          },
        } as RequestInit,
      );

      if (!response.ok) continue;

      const payload = (await response.json()) as {
        query?: { pages?: Record<string, CommonsPage> };
      };
      const pages = Object.values(payload.query?.pages ?? {}).sort(
        (left, right) =>
          (left.index ?? Number.MAX_SAFE_INTEGER) -
          (right.index ?? Number.MAX_SAFE_INTEGER),
      );
      const match = pages.find((page) => {
        const title = page.title ?? "";
        return (
          !unsuitablePage.test(title) &&
          !unsuitableImage.test(title) &&
          matchesDestination(title, destination.name) &&
          isSinglePhotograph(page)
        );
      });
      imageUrl =
        match?.imageinfo?.[0]?.thumburl ?? match?.imageinfo?.[0]?.url;
      if (imageUrl) break;
    }

    if (imageUrl) {
      return new Response(null, {
        status: 307,
        headers: {
          Location: imageUrl,
          "Cache-Control": "public, max-age=604800, s-maxage=2592000",
        },
      });
    }
  } catch {
    // The themed image below keeps the card usable if Commons is unavailable.
  }

  return new Response(null, {
    status: 307,
    headers: {
      Location: themeImages[destination.theme],
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
