import { destinationPhotos } from "../../../destination-image-manifest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const [cover] = destinationPhotos(slug);
  if (!cover) return new Response("Unknown destination", { status: 404 });
  return new Response(null, {
    status: 307,
    headers: { Location: cover.url, "Cache-Control": "public, max-age=86400, s-maxage=604800" },
  });
}
