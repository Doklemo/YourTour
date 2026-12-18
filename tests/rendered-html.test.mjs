import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

async function render(pathname = "/", init = { headers: { accept: "text/html" } }) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, init),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

function askGuide(message, history = []) {
  return render("/api/location-assistant", {
    method: "POST",
    headers: { accept: "application/x-ndjson", "content-type": "application/json" },
    body: JSON.stringify({ message, history }),
  });
}

async function guideEvents(response) {
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^application\/x-ndjson\b/);
  return (await response.text()).trim().split("\n").map(JSON.parse);
}

test("answers follow-up questions through the curated guide without an API key", async (t) => {
  const key = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  t.after(() => { if (key !== undefined) process.env.OPENAI_API_KEY = key; });

  const events = await guideEvents(await askGuide("How many days should I stay?", [{ role: "user", content: "Plan a trip to Paris." }]));
  assert.match(events[0].text, /Paris/);
  assert.deepEqual(events.at(-1), { type: "done", mode: "curated" });
});

test("forwards model text deltas and reports an interrupted stream", async (t) => {
  const key = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = "test-key";
  t.after(() => {
    if (key === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = key;
  });

  let interrupted = false;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.openai.com/v1/responses");
    const request = JSON.parse(init.body);
    assert.equal(request.stream, true);
    assert.match(request.input[0].content, /Paris/);
    const encoder = new TextEncoder();
    return new Response(new ReadableStream({ start(controller) {
      controller.enqueue(encoder.encode('data: {"type":"response.output_text.delta","delta":"Hello'));
      controller.enqueue(encoder.encode('"}\r\n\r\n'));
      if (!interrupted) {
        controller.enqueue(encoder.encode('data: {"type":"response.output_text.delta","delta":" Paris"}\n\ndata: {"type":"response.completed"}\n\n'));
      }
      controller.close();
    } }));
  });

  assert.deepEqual(await guideEvents(await askGuide("Plan a trip to Paris.")), [
    { type: "delta", text: "Hello" },
    { type: "delta", text: " Paris" },
    { type: "done", mode: "ai" },
  ]);
  interrupted = true;
  const events = await guideEvents(await askGuide("Plan a trip to Paris."));
  assert.equal(events[0].text, "Hello");
  assert.equal(events[1].type, "error");
});

test("server-renders the destination discovery home", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>YourTour — Explore the world, your way<\/title>/i);
  assert.match(html, /aria-label="YourTour home"/);
  assert.match(html, /aria-label="Search location"/);
  assert.match(html, /Default view/);
  assert.match(html, /Globe view/);
  assert.match(html, /\/destinations\/paris\?from=home/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/i);
});

test("keeps the product responsive and the starter preview removed", async () => {
  const [page, globePage, destinationPage, css, locationCss] = await Promise.all([
    readFile(new URL("../app/Home.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/ExploreGlobe.tsx", import.meta.url), "utf8"),
    readFile(
      new URL("../app/destinations/[slug]/Destination.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/destinations/[slug]/location.css", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<ExploreGlobe \/>/);
  assert.match(globePage, /country-open/);
  assert.match(globePage, /onPolygonClick/);
  assert.match(destinationPage, /location-photo-pagination/);
  assert.match(destinationPage, /dialog.showModal\(\)/);
  assert.match(destinationPage, /document\.body\.style\.overflow = "hidden"/);
  assert.match(css, /@media \(max-width: 700px\)/);
  assert.match(css, /@media \(max-width: 360px\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(locationCss, /\.planner-fields\s*\{\s*grid-template-columns:\s*repeat\(2,/);

  assert.deepEqual(
    await readdir(new URL("../app/_sites-preview", import.meta.url)).catch((error) => {
      if (error.code === "ENOENT") return [];
      throw error;
    }),
    [],
  );
});
