import { getCountry, getDestination } from "../../../data";
import { destinationImageManifest } from "../../../destination-image-manifest";

type CommonsPage = {
  index?: number;
  title?: string;
  imageinfo?: Array<{
    width?: number;
    height?: number;
    mime?: string;
    thumburl?: string;
    url?: string;
    descriptionurl?: string;
    extmetadata?: Record<string, { value?: string }>;
  }>;
};

type GalleryImage = {
  url: string;
  alt: string;
  credit: string;
  source: string;
};

const galleryCache = new Map<string, GalleryImage[]>();
const unsuitableImage =
  /(BMNG|location[_ -]?map|locator|flag|coat[_ -]?of[_ -]?arms|logo|montage|collage|composite|contact[_ -]?sheet|photo[_ -]?grid|image[_ -]?grid|gallery|multiple[_ -]?views?|panels?|comparison|before[_ -]?and[_ -]?after|diagram|infographic|annotated|poster|brochure|portrait|selfie|house[_ -]?build|(?:^|[_ -])car(?:[_ -]|$)|football|basketball|baseball|team[_ -]?photo|museum[_ -]?object|artifact|manuscript|painting|drawing|et[_ -]?al|zoosystematics|taxonomy|holotype|specimen|journal|scientific[_ -]?plate|figure[_ -]?\d+|satellite[_ -]?image|scan|\.svg(?:\/|$)|\.pdf(?:\/|$)|\.djvu(?:\/|$))/i;

const stripMarkup = (value = "") =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#(?:x([0-9a-f]+)|([0-9]+));/gi, (_match, hex, decimal) =>
      String.fromCodePoint(parseInt(hex ?? decimal, hex ? 16 : 10)),
    )
    .replace(/\s+/g, " ")
    .trim();

const normalizedWords = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .match(/[a-z0-9]+/g) ?? [];

const relevantTitle = (title: string, destinationName: string) => {
  const ignored = new Set([
    "the",
    "and",
    "city",
    "island",
    "islands",
    "valley",
    "national",
    "park",
    "region",
    "reserve",
  ]);
  const titleWords = new Set(normalizedWords(title));
  const destinationWords = normalizedWords(destinationName).filter(
    (word) => word.length > 3 && !ignored.has(word),
  );

  return (
    destinationWords.length === 0 ||
    destinationWords.some((word) => titleWords.has(word))
  );
};

const toGalleryImage = (
  page: CommonsPage,
  destinationName: string,
): GalleryImage | undefined => {
  const info = page.imageinfo?.[0];
  const width = info?.width ?? 0;
  const height = info?.height ?? 0;
  const ratio = height ? width / height : 0;
  const metadata = info?.extmetadata ?? {};
  const inspectionText = `${page.title ?? ""} ${stripMarkup(
    metadata.ImageDescription?.value,
  )}`;

  if (
    !info ||
    info.mime !== "image/jpeg" ||
    width < 900 ||
    height < 500 ||
    ratio < 0.85 ||
    ratio > 2.4 ||
    unsuitableImage.test(inspectionText) ||
    !relevantTitle(page.title ?? "", destinationName)
  ) {
    return undefined;
  }

  const url = info.thumburl ?? info.url;
  if (!url) return undefined;

  const rawCredit =
    stripMarkup(metadata.Artist?.value) ||
    stripMarkup(metadata.Credit?.value) ||
    "Wikimedia Commons contributor";
  const credit =
    rawCredit.length > 90 ? `${rawCredit.slice(0, 87).trim()}…` : rawCredit;

  return {
    url,
    alt: `${destinationName} travel highlight`,
    credit,
    source:
      info.descriptionurl ??
      `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title ?? "")}`,
  };
};

async function searchCommons(query: string, destinationName: string) {
  const parameters = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `${query} filetype:bitmap -montage -collage -diagram -map`,
    gsrnamespace: "6",
    gsrlimit: "40",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1600",
    format: "json",
    origin: "*",
  });

  const response = await fetch(
    `https://commons.wikimedia.org/w/api.php?${parameters.toString()}`,
    {
      headers: {
        "User-Agent": "YourTour/1.0 (destination gallery)",
      },
      cf: {
        cacheEverything: true,
        cacheTtl: 604800,
      },
    } as RequestInit,
  );

  if (!response.ok) return [];

  const payload = (await response.json()) as {
    query?: { pages?: Record<string, CommonsPage> };
  };

  return Object.values(payload.query?.pages ?? {})
    .sort(
      (left, right) =>
        (left.index ?? Number.MAX_SAFE_INTEGER) -
        (right.index ?? Number.MAX_SAFE_INTEGER),
    )
    .map((page) => toGalleryImage(page, destinationName))
    .filter((image): image is GalleryImage => Boolean(image));
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> | { slug: string } },
) {
  const { slug } = await Promise.resolve(context.params);
  const destination = getDestination(slug);
  const country = destination ? getCountry(destination.countryId) : undefined;

  if (!destination || !country) {
    return Response.json({ images: [] }, { status: 404 });
  }

  const cached = galleryCache.get(slug);
  if (cached) {
    return Response.json(
      { images: cached },
      { headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } },
    );
  }

  try {
    const queries = [
      `intitle:${destination.name} ${country.name}`,
      `intitle:${destination.name.split("&").at(-1)?.trim() ?? destination.name} ${country.name}`,
      `intitle:${destination.name} ${destination.region}`,
    ];
    const found: GalleryImage[] = [];
    const seen = new Set<string>();
    const heroImage = destinationImageManifest[slug];

    for (const query of queries) {
      const images = await searchCommons(query, destination.name);
      for (const image of images) {
        const identity = decodeURIComponent(image.url)
          .replace(/\/thumb\//, "/")
          .replace(/\/\d+px-[^/]+$/, "")
          .toLowerCase();
        if (seen.has(identity) || image.url === heroImage) continue;
        seen.add(identity);
        found.push(image);
        if (found.length === 6) break;
      }
      if (found.length === 6) break;
    }

    galleryCache.set(slug, found);
    return Response.json(
      { images: found },
      { headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } },
    );
  } catch {
    return Response.json(
      { images: [] },
      { headers: { "Cache-Control": "public, max-age=300, s-maxage=900" } },
    );
  }
}
