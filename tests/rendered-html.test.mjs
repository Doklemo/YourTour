import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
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

test("server-renders the YourTour globe experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>YourTour — Explore the world, your way<\/title>/i);
  assert.match(html, /aria-label="YourTour home"/);
  assert.match(html, /Drag to explore/);
  assert.match(html, /Available to explore/);
  assert.match(html, /country collections live/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/i);
});

test("keeps the product responsive and the starter preview removed", async () => {
  const [page, destinationPage, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(
      new URL("../app/destinations/[slug]/page.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(page, /pilot-status-compact/);
  assert.match(page, /country-open/);
  assert.match(destinationPage, /destination-gallery/);
  assert.match(destinationPage, /document\.body\.style\.overflow = "hidden"/);
  assert.match(css, /@media \(max-width: 700px\)/);
  assert.match(css, /@media \(max-width: 360px\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /\.planner-fields\s*\{[\s\S]*grid-template-columns:\s*1fr/);

  assert.deepEqual(
    await readdir(new URL("../app/_sites-preview", import.meta.url)),
    [],
  );
});
