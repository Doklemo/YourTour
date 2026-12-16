const events = new Set(["client_error", "unhandled_rejection", "image_error", "ttfb_ms", "fcp_ms"]);

export async function POST(request: Request) {
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 256 || request.headers.get("sec-fetch-site") === "cross-site") {
    return new Response(null, { status: 400 });
  }
  const data = await request.json().catch(() => null);
  if (!events.has(data?.event) || !["home", "details"].includes(data.page) ||
      !Number.isInteger(data.value) || data.value < 0 || data.value > 600000) {
    return new Response(null, { status: 400 });
  }
  console.info(JSON.stringify({ source: "yourtour", event: data.event, page: data.page, value: data.value }));
  return new Response(null, { status: 204 });
}
