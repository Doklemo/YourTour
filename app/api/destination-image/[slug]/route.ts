import {
  extraDestinationSeeds,
  themeImages,
  type DestinationTheme,
  type ExtraDestinationSeed,
} from "../../../extra-destinations";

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

type CommonsPage = {
  title?: string;
  thumbnail?: {
    source?: string;
  };
};

const unsuitablePage = /(disambiguation|list of|flag|map|administrative division)/i;
const unsuitableImage = /(BMNG|location_map|locator|flag|coat_of_arms|logo|\.svg\/)/i;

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
    const primaryName =
      destination.name.split("&").at(-1)?.trim() ?? destination.name;
    const directTitle = pageTitleOverrides[destination.id] ?? primaryName;
    const directParameters = new URLSearchParams({
      action: "query",
      titles: directTitle,
      redirects: "1",
      prop: "pageimages",
      piprop: "thumbnail",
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
        !unsuitableImage.test(candidate)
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
      `intitle:"${destination.name}" ${destination.country} ${landscapeHint}`,
      `"${destination.name}" ${destination.region} ${destination.country} ${landscapeHint}`,
    ];
    for (const search of imageUrl ? [] : searches) {
      const parameters = new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: search,
        gsrlimit: "8",
        prop: "pageimages",
        piprop: "thumbnail",
        pithumbsize: "1400",
        format: "json",
        origin: "*",
      });
      const response = await fetch(
        `https://en.wikipedia.org/w/api.php?${parameters.toString()}`,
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
      const pages = Object.values(payload.query?.pages ?? {});
      const match = pages.find(
        (page) =>
          !unsuitablePage.test(page.title ?? "") &&
          /\.(jpe?g|png|webp)$/i.test(page.thumbnail?.source ?? "") &&
          !unsuitableImage.test(
            page.thumbnail?.source ?? "",
          ),
      );
      imageUrl = match?.thumbnail?.source;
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
