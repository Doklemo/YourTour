import catalogue from "./destination-photos.json";

type Photo = { file: string; width?: number; artist?: string; license?: string; licenseUrl?: string };
const photos: Record<string, Photo[]> = catalogue;

// The first photo is the cover. Keep the full catalogue out of client bundles.
export function destinationPhotos(slug: string) {
  if (!Object.hasOwn(photos, slug)) return [];
  return photos[slug].map(({ file, width, artist, license, licenseUrl }) => {
    if (file.startsWith("/")) return { url: file };
    const name = file.split("/").pop()!;
    const base = "https://thumb.wikimedia.org/wikipedia/commons/thumb/" + file + "/";
    return {
      url: width && width <= 1280
        ? "https://upload.wikimedia.org/wikipedia/commons/" + file
        : base + "1280px-" + name,
      preview: base + "250px-" + name,
      source: "https://commons.wikimedia.org/wiki/File:" + name,
      credit: artist || "Wikimedia Commons",
      license,
      licenseUrl: licenseUrl?.replace(/^http:/, "https:"),
    };
  });
}
