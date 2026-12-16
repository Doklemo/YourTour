import { getDestination } from "../../../data";
import { destinationPhotos } from "../../../destination-image-manifest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const [cover, ...photos] = destinationPhotos(slug);
  const place = getDestination(slug);
  if (!cover || !place) return Response.json({ images: [] }, { status: 404 });
  return Response.json({
    cover,
    images: photos.map((photo, index) => ({ ...photo, alt: place.name + " — photo " + (index + 2) })),
  }, { headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } });
}
