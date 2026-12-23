import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import next from "next";
import { chromium } from "playwright-core";

let browser, app, server, baseURL;
before(async () => {
  if (process.env.YOURTOUR_TEST_PORT) {
    baseURL = "http://127.0.0.1:" + Number(process.env.YOURTOUR_TEST_PORT);
  } else {
    app = next({ dev: false, hostname: "127.0.0.1" });
    await app.prepare();
    server = createServer(app.getRequestHandler()).listen(0, "127.0.0.1");
    await once(server, "listening");
    baseURL = "http://127.0.0.1:" + server.address().port;
  }
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
});

after(async () => {
  await browser?.close();
  server?.closeAllConnections();
  server?.close();
  await app?.close();
});

test("Guide history restores separate conversations and continues the selected one", async t => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 } });
  t.after(() => page.close());
  page.setDefaultTimeout(12000);
  const requests = [];
  await page.route("**/api/location-assistant", route => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({
      contentType: "application/x-ndjson",
      body: '{"type":"delta","text":"Try a tea ceremony."}\n{"type":"done","mode":"ai"}\n',
    });
  });
  await page.goto("/?assistant=1");
  const button = name => page.getByRole("button", { name, exact: true });
  const ask = async message => {
    await page.locator("#guide-question").fill(message);
    await button("Send message").click();
    await page.locator(".guide-message-tools").last().waitFor();
  };
  await ask("Kyoto tea");
  await button("New chat").click();
  await ask("Paris museums");
  await page.reload();
  await page.getByText("Paris museums", { exact: true }).waitFor();
  await button("Chat history").click();
  assert.equal(await page.locator(".guide-history-entry").count(), 2);
  await page.locator(".guide-history-entry").filter({ hasText: "Kyoto tea" }).click();
  await ask("What about rain?");
  await page.locator(".guide-message-tools").nth(1).waitFor();
  assert.deepEqual(requests[1].history, []);
  assert.deepEqual(requests[2].history.map(turn => turn.content), ["Kyoto tea", "Try a tea ceremony."]);
  await page.reload();
  await page.getByText("What about rain?", { exact: true }).waitFor();
  await button("Chat history").click();
  await page.evaluate(() => localStorage.setItem("yourtour-saved-plans", "[]"));
  await button("Delete chat: Paris museums").click();
  const dialog = page.getByRole("dialog", { name: "Delete this chat?" });
  await dialog.getByText("Paris museums", { exact: true }).waitFor();
  await button("Cancel").click();
  assert.equal(await page.locator(".guide-history-entry").count(), 2);
  await button("Delete chat: Paris museums").click();
  await dialog.getByRole("button", { name: "Delete chat" }).click();
  await page.locator(".guide-history-entry").filter({ hasText: "Paris museums" }).waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => localStorage.getItem("yourtour-saved-plans")), "[]");
  assert.equal(await page.locator(".guide-history-entry").count(), 1);
});

test("Guide formats streamed and restored headings, lists and prices", async t => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 } });
  t.after(() => page.close());
  const parts = [
    "## Krabi tips\n\n- **Pack** water\n- Bring sunscreen\n\n### Route\n\n3. Beach",
    "\n   - Swim\n   - Rest\n4. Market\n\n| Item | THB | NGN |\n|---|---|---|\n| Stops | **Roma**<br>Condesa<br/>Centro<BR />Polanco | CDMX |\n| **Total** | 100 | 4,500 |",
    "\n\n**Krabi · 1 day**\n\n**Day 1**\n• Take a walk",
  ];
  await page.route("**/api/location-assistant", route => route.fulfill({
    contentType: "application/x-ndjson",
    body: [...parts.map(text => ({ type: "delta", text })), { type: "done", mode: "ai" }]
      .map(event => JSON.stringify(event)).join("\n") + "\n",
  }));
  await page.goto("/?assistant=1");
  await page.locator("#guide-question").fill("Krabi tips");
  await page.getByRole("button", { name: "Send message" }).click();
  const answer = page.locator(".guide-answer");
  for (const width of [390, 1440]) {
    if (width === 1440) {
      await page.setViewportSize({ width, height: 900 });
      await page.locator(".guide-topbar .theme-switch").click();
      await page.reload();
    }
    await page.locator(".guide-message-tools").waitFor();
    assert.equal(await answer.locator("h2").innerText(), "Krabi · 1 day");
    assert.deepEqual(await answer.locator("h3").allInnerTexts(), ["Krabi tips", "Day 1"]);
    assert.equal(await answer.locator("h4").innerText(), "Route");
    assert.equal(await answer.locator("ul strong").innerText(), "Pack");
    assert.equal(await answer.locator("ol").getAttribute("start"), "3");
    assert.equal(await answer.locator("ol > li").count(), 2);
    assert.equal(await answer.locator("ol ul li").count(), 2);
    assert.equal(await answer.locator("td div br").count(), 3);
    assert.doesNotMatch(await answer.locator("table").innerText(), /<br/i);
    assert.equal(await page.locator('a[href*="/destinations/rome?"]').count(), 0);
    assert.equal(await answer.getByRole("link", { name: "CDMX" }).count(), 1);
    assert.equal(await answer.locator(".guide-table-total td").count(), 2);
    assert.equal(await answer.locator("td > span").first().isVisible(), width === 390);
    assert.ok(await answer.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  }
});

test("Guide links open separately and remain usable after restoring a chat", async t => {
  const page = await browser.newPage({ baseURL, viewport: { width: 320, height: 700 } });
  t.after(() => page.close());
  const text = [
    "Visit [**Kyoto guide**](https://example.com/kyoto?day=1&lang=en).",
    "- www.example.org",
    "- https://example.org/" + "long".repeat(30) + ".",
    "- [Invalid](javascript:alert(1)) and [Data](data:text/plain,hello)",
    "",
    "| Item | Source |\n|---|---|\n| Trains | [Timetable](https://example.com/train) |",
  ].join("\n");
  await page.route("**/api/location-assistant", route => route.fulfill({
    contentType: "application/x-ndjson",
    body: JSON.stringify({ type: "delta", text }) + '\n{"type":"done","mode":"ai"}\n',
  }));
  await page.context().route("https://example.com/**", route => route.fulfill({ body: "Test guide" }));
  await page.goto("/?assistant=1");
  await page.locator("#guide-question").fill("Travel links");
  await page.getByRole("button", { name: "Send message" }).click();
  const answer = page.locator(".guide-answer");
  for (const restored of [false, true]) {
    if (restored) {
      await page.locator(".guide-topbar .theme-switch").click();
      await page.reload();
    }
    await page.locator(".guide-message-tools").waitFor();
    const links = answer.locator("a");
    assert.equal(await links.count(), 4);
    assert.equal(await links.first().locator("strong").innerText(), "Kyoto guide");
    assert.equal(await links.nth(1).getAttribute("href"), "https://www.example.org/");
    assert.ok(!(await links.nth(2).getAttribute("href")).endsWith("."));
    assert.equal(await answer.locator("td a").count(), 1);
    assert.ok(await answer.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  }
  const [tab] = await Promise.all([page.waitForEvent("popup"), answer.locator("a").first().click()]);
  assert.equal(tab.url(), "https://example.com/kyoto?day=1&lang=en");
  await tab.close();
  assert.ok(await answer.isVisible());
});

test("Destination names open details and return to the original guide chat", async t => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 } });
  t.after(() => page.close());
  page.setDefaultTimeout(12000);
  const text = "## **Kyoto**\n- Vancouver Island or Vancouver\n- Montréal and Montreal\n- Parisian food\n- Roma, Italy\n- Jozi, CDMX and the Eternal City\n\n| Destination | Days |\n|---|---|\n| Paris | 3 |";
  await page.route("**/api/location-assistant", route => route.fulfill({
    contentType: "application/x-ndjson",
    body: JSON.stringify({ type: "delta", text }) + '\n{"type":"done","mode":"ai"}\n',
  }));
  await page.goto("/?tab=plans&assistant=1");
  await page.locator("#guide-question").fill("Compare destinations");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.locator(".guide-message-tools").waitFor();
  const answer = page.locator(".guide-answer");
  const ids = await answer.locator("a").evaluateAll(links => links.map(link => new URL(link.href).pathname.split("/").pop()));
  assert.deepEqual(ids, ["kyoto", "vancouver-island", "vancouver", "montreal", "montreal", "rome", "johannesburg-soweto", "mexico-city", "rome", "paris"]);
  await answer.getByRole("link", { name: "CDMX" }).click();
  await page.waitForURL("**/destinations/mexico-city?**");
  await page.locator(".location-back").click();
  await answer.getByRole("link", { name: "Kyoto" }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("tab"), "plans");
  await answer.getByRole("link", { name: "Paris", exact: true }).click();
  await page.waitForURL("**/destinations/paris?**");
});

test("Guide welcome layout and accessible composer", async t => {
  const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
  t.after(() => page.close());
  await page.goto("/?assistant=1", { waitUntil: "domcontentloaded" });
  const guide = page.locator(".travel-guide");
  await guide.waitFor();
  const field = guide.getByRole("textbox", { name: "Ask your tour guide" });
  await field.waitFor();
  const options = guide.getByRole("group", { name: "Ideas to get started" });
  assert.equal(await options.getByRole("button").count(), 6);
  assert.equal(await options.locator("img").count(), 6);
  await guide.locator(".guide-welcome img").evaluateAll(images => Promise.all(images.map(img => img.decode())));
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[1440, 900], [390, 844], [320, 640]]) {
    await page.setViewportSize({ width, height });
    const layout = await guide.locator(".guide-layout").boundingBox();
    if (width >= 1024) assert.ok(Math.abs(layout.width - width * 0.6) < 1);
    for (const selector of [".guide-layout", ".guide-orb", ".guide-greeting", ".guide-intro p", ".guide-suggestions"]) {
      const box = await guide.locator(selector).boundingBox();
      assert.ok(Math.abs(box.x + box.width / 2 - width / 2) < 1, selector + " centered at " + width);
    }
    const cells = await options.getByRole("button").evaluateAll(items => items.map(item => item.getBoundingClientRect().toJSON()));
    assert.equal(new Set(cells.map(cell => cell.x)).size, 2);
    assert.equal(new Set(cells.map(cell => cell.y)).size, 3);
    assert.ok(cells.every(cell => cell.x >= 0 && cell.right <= width));
    const input = await field.boundingBox();
    assert.ok(input.y + input.height <= height);
  }
});

test("Gallery uses small previews and recovers from a stalled full photo", async t => {
  const page = await browser.newPage({ baseURL });
  t.after(() => page.close());
  const preview = "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Test.jpg/250px-Test.jpg";
  const url = preview.replace("250px-", "1280px-");
  await page.route("**/api/destination-gallery/kyoto*", route => route.fulfill({
    json: { images: [{ url, preview, alt: "Kyoto test photo", credit: "" }] },
  }));
  await page.route(preview, route => route.fulfill({ path: "public/destinations/kyoto.jpg" }));
  let requests = 0;
  await page.route(url, () => { requests++; });
  await page.goto("/destinations/kyoto", { waitUntil: "domcontentloaded" });
  const thumb = page.getByRole("button", { name: "Show photo 2" });
  await thumb.locator("img").evaluate(img => img.decode());
  assert.equal(requests, 0);
  const started = page.waitForRequest(url);
  await thumb.click();
  await started;
  const recovered = page.locator(`.location-photo img[src="${preview}"]`);
  await recovered.waitFor({ timeout: 12000 });
  await recovered.evaluate(img => img.decode());
  assert.equal(requests, 1);
});

for (const width of [390, 1366]) {
  test("Production discovery and trip management at " + width, async t => {
    const context = await browser.newContext({ baseURL, viewport: { width, height: width === 390 ? 844 : 768 } });
    t.after(() => context.close());
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    const errors = [];
    page.on("pageerror", error => {
      errors.push(error.message);
      t.diagnostic(error.message);
    });
    page.on("response", response => {
      if (response.status() >= 400 && response.url().includes("/destinations/")) {
        t.diagnostic("Destination response " + response.status() + " " + response.url());
      }
    });
    const metrics = [];
    page.on("response", res => {
      if (res.url().endsWith("/api/metrics")) metrics.push(res.status());
    });
    await page.addInitScript(() => {
      window.paintTime = 0;
      window.layoutShift = 0;
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) window.paintTime = entry.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.layoutShift += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const receivedMetric = page.waitForResponse(res => res.url().endsWith("/api/metrics") && res.status() === 204);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const button = name => page.getByRole("button", { name, exact: true });
    const front = page.locator('[data-position="front"]');
    await front.locator("img").first().evaluate(image => image.decode());
    await page.waitForFunction(() => window.paintTime > 0);
    await receivedMetric;
    const timings = await page.evaluate(() => ({
      ttfbMs: Math.round(performance.getEntriesByType("navigation")[0].responseStart),
      lcpMs: Math.round(window.paintTime),
      layoutShift: window.layoutShift,
      imageBytes: performance.getEntriesByType("resource").filter(r => r.initiatorType === "img").reduce((n, r) => n + r.transferSize, 0),
      width: document.documentElement.scrollWidth,
    }));
    t.diagnostic(JSON.stringify(timings));
    assert(timings.width <= width);
    await button("Dark mode").click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    const noTransitions = await page.addStyleTag({ content: ".destination-layer { transition: none !important; }" });
    const stack = page.locator(".home-featured");
    await stack.press("ArrowRight");
    await page.waitForURL(/card=kyoto/);
    await page.locator('[data-position="departing"]').waitFor({ state: "detached" });
    await noTransitions.evaluate(node => node.remove());
    await stack.press("ArrowLeft");
    await page.waitForURL(url => url.searchParams.get("card") !== "kyoto");
    await page.locator('[data-position="departing"]').waitFor({ state: "detached" });
    await stack.press("ArrowRight");
    await page.waitForURL(/card=kyoto/);
    const favorite = front.getByRole("button", { name: "Save Kyoto" });
    // Simulate a write from another tab before its storage event reaches React.
    await favorite.evaluate(button => button.addEventListener("click", () => {
      localStorage.setItem("yourtour-favorites", JSON.stringify(["paris", { future: true }]));
    }, { once: true, capture: true }));
    await favorite.click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("yourtour-favorites"))?.includes("kyoto"));
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("yourtour-favorites"))),
      ["paris", { future: true }, "kyoto"]);
    await button("Saved destinations").click();
    await page.getByRole("link", { name: "See details for Kyoto" }).waitFor();
    await button("Explore").click();
    await button("Filters").click();
    await page.locator("#filter-country").selectOption("japan");
    await page.locator("#filter-sort").selectOption("Lowest daily cost");
    await page.locator(".filter-apply").click();
    // Kyoto is in the second batch. Reach the end of the first six on mobile.
    await page.locator(".home-card-grid").getByRole("link").nth(5).scrollIntoViewIfNeeded();
    await page.getByRole("link", { name: "See details for Kyoto" }).click();
    await button("Back to explore").click();
    await page.locator(".clear-active-filters").click();
    await button("Globe view").click();
    await button("Browse countries").click();
    await button("Nigeria").click();
    await page.locator('[data-destination="obudu"]').click();
    await button("Back to explore").click();
    await page.locator('[data-destination="obudu"][aria-current]').waitFor();
    await button("Close country destinations").click();
    await button("Default view").click();
    await front.getByRole("link").click();
    await button("Build my visit plan").click();
    const country = button("Starting country");
    await country.press("Enter");
    const search = page.getByPlaceholder("Search countries");
    await page.locator('input[placeholder="Search countries"]:focus').waitFor();
    await search.fill("zzzzzz");
    await page.getByText("No matching option").waitFor();
    await search.fill("Japan");
    await search.press("ArrowDown");
    await page.locator('[role="option"]:focus').filter({ hasText: "Japan" }).waitFor();
    await page.keyboard.press("Escape");
    assert(await country.evaluate(el => el === document.activeElement));
    await country.press("Enter");
    await page.locator('input[placeholder="Search countries"]:focus').waitFor();
    await page.keyboard.press("Tab");
    assert(await button("Starting city").evaluate(el => el === document.activeElement));
    const style = button("Travel style");
    await style.press("ArrowDown");
    await page.locator('[role="option"][aria-selected="true"]:focus').waitFor();
    await page.keyboard.press("End");
    await page.locator('[role="option"]:focus').filter({ hasText: "Premium" }).waitFor();
    await page.keyboard.press("Home");
    await page.locator('[role="option"]:focus').filter({ hasText: "Essential" }).waitFor();
    await page.keyboard.press("Enter");
    assert.match(await style.innerText(), /Essential/);
    const save = button("Save this visit plan");
    const days = page.locator('input[type="number"]').first();
    await days.fill("31");
    assert(await save.isDisabled());
    await days.fill("3");
    await page.locator(".trip-day textarea").first().fill("Morning walk");
    const hiddenTrip = { id: "future-trip", unknownFormat: { notes: ["Keep this"] } };
    await page.evaluate(row => localStorage.setItem("yourtour-saved-plans", JSON.stringify([row])), hiddenTrip);
    await save.click();
    await page.locator("dialog[open]").getByRole("button", { name: "Back to My Plan" }).click();
    await page.getByText(/Some trip records/).waitFor();
    const period = page.getByLabel("Filter trips");
    await period.selectOption("Past");
    await page.getByText("No trips in this group.").waitFor();
    await period.selectOption("All trips");
    await page.getByLabel("Sort trips").selectOption("Lowest cost");
    await page.locator(".home-plan-edit").click();
    await page.locator(".trip-day textarea").first().waitFor();
    assert.equal(await page.locator(".trip-day textarea").first().inputValue(), "Morning walk");
    const other = await page.context().newPage();
    other.setDefaultTimeout(12000);
    await other.goto(page.url(), { waitUntil: "domcontentloaded" });
    const notes = other.locator(".trip-day textarea").first();
    async function editElsewhere(text) {
      await notes.fill(text);
      await other.getByRole("button", { name: "Save changes" }).click();
      await other.getByRole("button", { name: "Visit plan saved" }).waitFor();
    }
    await editElsewhere("Museum");
    await page.locator(".trip-day textarea").first().fill("Picnic");
    await button("Save changes").click();
    await page.getByText(/changed in another tab/).waitFor();
    assert.equal(await page.locator(".trip-day textarea").first().inputValue(), "Picnic");
    await button("Close visit plan").click();
    await button("Back to My Plan").click();
    await page.locator(".home-plan-delete").click();
    await editElsewhere("Gallery");
    await button("Delete trip").click();
    await page.getByText(/changed in another tab/).waitFor();
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("yourtour-saved-plans"))[0].itinerary[0]), "Gallery");
    await button("Cancel").click();
    assert.equal(await page.locator(".home-plan").count(), 1);
    await page.locator(".home-plan-delete").click();
    await button("Delete trip").click();
    await page.locator(".home-plan").waitFor({ state: "detached" });
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("yourtour-saved-plans"))), [hiddenTrip]);
    await notes.fill("Lunch");
    await other.getByRole("button", { name: "Save changes" }).click();
    await other.getByText(/deleted in another tab/).waitFor();
    await other.close();
    assert.deepEqual(errors, []);
    assert(metrics.every(status => status === 204));
  });
}

test("Save a guide route as one plan and edit a stop without losing the other", async t => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, colorScheme: "dark" });
  t.after(() => page.close());
  page.setDefaultTimeout(15000);
  const plan = {
    destinationId: "kyoto", destination: "Kyoto → Paris", country: "Japan, France",
    dayDestinations: ["kyoto", "kyoto", "paris", "paris"], days: 4,
    itinerary: ["Arrive", "Tea ceremony", "Transfer", "Visit the Louvre"],
    originIso: "NG", city: "Lagos", adults: 2, children: 0, startDate: "",
    currency: "NGN", checkedItems: [], style: "Comfort", estimatedTotal: 6500000,
  };
  await page.route("**/api/location-assistant", route => route.fulfill({
    contentType: "application/x-ndjson",
    body: [ { type: "delta", text: "**Kyoto → Paris · 4 days**" }, { type: "done", mode: "ai", plan } ].map(event => JSON.stringify(event)).join("\n") + "\n",
  }));
  const button = name => page.getByRole("button", { name, exact: true });
  await page.goto("/?assistant=1");
  await page.fill("#guide-question", "Plan four days in Kyoto and Paris");
  await button("Send message").click();
  await button("Save to My Plan").click();
  await button("View My Plan").click();
  await page.locator(".home-plan-edit").click();
  await page.getByLabel("Days in Kyoto").fill("3");
  await page.locator(".trip-day textarea").nth(2).fill("Garden walk");
  await page.getByText("Use your own prices").click();
  await page.getByLabel(/Group fare for all legs/).fill("500000");
  await button("Save changes").click();
  await page.locator("dialog[open]").getByRole("button", { name: "Back to My Plan" }).click();
  await page.locator(".home-plan-edit").waitFor();
  await page.reload();
  await page.locator(".trip-preview summary").click();
  await page.getByText("Garden walk").waitFor();
  assert.equal(await page.locator(".home-plan-edit").count(), 1);
  assert.match(await page.locator(".trip-timeline li").last().innerText(), /Day 5 · Paris\s+Visit the Louvre/);
  const [saved] = await page.evaluate(() => JSON.parse(localStorage.getItem("yourtour-saved-plans")));
  assert.deepEqual(saved.dayDestinations, ["kyoto", "kyoto", "kyoto", "paris", "paris"]);
  // One room for three nights in Kyoto and one in Paris, with a single group fare and buffer.
  const subtotal = 500000 + (190000 * 3 + 275000) * 0.45 + (190000 * 3 + 275000 * 2) * 2 * 0.55;
  assert.equal(saved.estimatedTotal, Math.round(subtotal * 1.1));
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: async url => { window.copiedTrip = url; } } }));
  await page.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await button("Share").click();
  await page.getByText("Trip link copied.").waitFor();
  const link = await page.evaluate(() => window.copiedTrip);
  const copy = await browser.newPage({ baseURL });
  t.after(() => copy.close());
  await copy.goto(link, { waitUntil: "domcontentloaded" });
  assert.equal(await copy.getByLabel("Days in Kyoto").inputValue(), "3");
  assert.equal(await copy.getByLabel("Days in Paris").inputValue(), "2");
  assert.equal(await copy.locator(".trip-day textarea").nth(2).inputValue(), "Garden walk");
  await copy.getByText("Use your own prices").click();
  assert.equal(await copy.getByLabel(/Group fare for all legs/).inputValue(), "500000");
});

test("Mobile photo swipes update the hero and the open gallery", async t => {
  const page = await browser.newPage({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  t.after(() => page.close());
  page.setDefaultTimeout(9000);
  await page.route("**/api/destination-gallery/kyoto*", route => route.fulfill({
    json: { images: [{ url: "/home/paris.png", alt: "Second photo", credit: "" }] },
  }));
  await page.goto("/destinations/kyoto", { waitUntil: "domcontentloaded" });
  const dev = await page.context().newCDPSession(page);
  const swipe = async (selector, dir) => {
    const box = await page.locator(selector).boundingBox();
    for (let step = 0; step <= 10; step++) {
      const x = box.x + box.width * (0.5 + dir * (step - 5) * 0.078);
      await dev.send("Input.dispatchTouchEvent", { type: step ? "touchMove" : "touchStart", touchPoints: [{ x, y: box.y + box.height / 2 }] });
    }
    await dev.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  await page.getByRole("button", { name: "Show photo 2" }).waitFor();
  await swipe(".location-photo", -1);
  await page.locator('[aria-label="Show photo 2"][aria-pressed=true]').waitFor();
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await page.locator(".location-photo").tap();
  await page.locator(".gallery-lightbox[open] .location-strip").waitFor();
  await page.waitForFunction(() => document.querySelector(".gallery-lightbox .location-strip").scrollLeft > 0);
  await swipe(".gallery-lightbox .location-strip", 1);
  await page.getByText(/01 \/ 02/).waitFor();
});

test("IP defaults and shared trip links work across separate devices", async t => {
  const page = await browser.newPage({ baseURL, extraHTTPHeaders: { "x-vercel-ip-country": "GB", "x-vercel-ip-city": "Newcastle%20upon%20Tyne" } });
  const recipient = await browser.newPage({ baseURL, extraHTTPHeaders: { "x-vercel-ip-country": "CA", "x-vercel-ip-city": "Toronto" } });
  t.after(() => Promise.all([page.close(), recipient.close()]));
  for (const tab of [page, recipient]) {
    tab.setDefaultTimeout(12000);
    await tab.route("https://api.frankfurter.dev/**", route => route.fulfill({ json: [{ base: "NGN",
      quote: new URL(route.request().url()).searchParams.get("quotes"), rate: 0.001, date: new Date().toISOString() }] }));
  }
  await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: async data => { window.sharedTrip = data.url; } }));
  await page.goto("/destinations/kyoto?build=1", { waitUntil: "domcontentloaded" });
  const button = (tab, name) => tab.getByRole("button", { name, exact: true });
  assert.match(await button(page, "Starting country").innerText(), /United Kingdom/);
  assert.match(await button(page, "Starting city").innerText(), /Newcastle upon Tyne/);
  assert.match(await button(page, "Display currency").innerText(), /GBP/);
  await page.locator(".trip-day textarea").first().fill("Tea and gardens 🍵");
  await button(page, "Save this visit plan").click();
  await page.locator(".location-plan-return").click();
  await page.locator(".trip-preview summary").click();
  await button(page, "Share").click();
  const url = await page.evaluate(() => window.sharedTrip);
  assert.match(url, /\/destinations\/kyoto#trip=1\./);
  await recipient.goto(url, { waitUntil: "domcontentloaded" });
  assert.equal(await recipient.locator(".trip-day textarea").first().inputValue(), "Tea and gardens 🍵");
  assert.match(await button(recipient, "Display currency").innerText(), /GBP/);
  assert.match(await button(recipient, "Starting city").innerText(), /Newcastle upon Tyne/);
  assert.equal(await recipient.evaluate(() => localStorage.getItem("yourtour-saved-plans")), null);
  await button(recipient, "Save this visit plan").click();
  await recipient.locator(".location-plan-return").waitFor();
});

test("Internal navigation and history work without route responses", async t => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 } });
  t.after(() => page.close());
  page.setDefaultTimeout(8000);
  const requests = [];
  await page.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === baseURL && (request.headers().rsc || url.searchParams.has("_rsc") ||
        (request.isNavigationRequest() && request.frame() === page.mainFrame() && url.pathname !== "/"))) {
      requests.push(url.pathname);
      return route.abort();
    }
    return route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const front = page.locator('[data-position="front"] a');
  await front.waitFor();
  await page.waitForFunction(() => document.querySelector('[data-position="front"] a')?.getAttribute("href")?.includes("returnTo"));
  await front.click();
  await page.locator("#location-name").waitFor();
  await page.goBack();
  await front.waitFor();
  await page.goForward();
  await page.locator("#location-name").waitFor();
  await page.locator(".location-back").click();
  await front.waitFor();
  await page.getByRole("button", { name: "My Plan", exact: true }).click();
  await page.getByRole("heading", { name: "My Plan", exact: true }).waitFor();
  await page.getByRole("button", { name: "Explore", exact: true }).click();
  await page.getByRole("searchbox").fill("Kyoto");
  await page.getByRole("link", { name: "See details for Kyoto" }).click();
  await page.locator("#location-name").waitFor();
  await page.locator(".location-back").click();
  assert.equal(await page.getByRole("searchbox").inputValue(), "Kyoto");
  assert.deepEqual(requests, []);
});

test("Mobile globe rotates, zooms and opens countries without desktop textures", async t => {
  const page = await browser.newPage({
    baseURL, viewport: { width: 390, height: 844 }, deviceScaleFactor: 3,
    hasTouch: true, isMobile: true, reducedMotion: "reduce",
  });
  t.after(() => page.close());
  page.setDefaultTimeout(12000);
  const assets = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/globe/")) assets.push(path);
  });
  await page.goto("/?view=globe", { waitUntil: "domcontentloaded" });
  await page.locator(".globe-loader.hidden").waitFor({ state: "attached" });
  const canvas = page.locator(".mobile-earth");
  const box = await canvas.boundingBox();
  assert.ok(await canvas.evaluate(node => node.width <= node.clientWidth * 2));
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const radius = box.width * .45;
  // Project an inland point in Egypt from the initial camera at 12 N, 4 E.
  await page.touchscreen.tap(x + .39 * radius, y - .278 * radius);
  await page.getByRole("dialog", { name: "Destinations in Egypt" }).waitFor();
  await page.getByRole("button", { name: "Close country destinations" }).click();
  const marker = page.getByRole("button", { name: "Explore Nigeria" });
  await marker.tap();
  await page.getByRole("dialog", { name: "Destinations in Nigeria" }).waitFor();
  await page.getByRole("button", { name: "Close country destinations" }).click();
  const dev = await page.context().newCDPSession(page);
  const touch = (type, offsets) => dev.send("Input.dispatchTouchEvent", {
    type, touchPoints: offsets.map((dx, id) => ({ x: x + dx, y, id })),
  });
  const france = page.getByRole("button", { name: "Explore France" });
  const before = await france.boundingBox();
  await touch("touchStart", [-35, 35]);
  await touch("touchMove", [-52, 52]);
  await touch("touchEnd", []);
  assert.ok((await france.boundingBox()).y < before.y - 12);
  const start = await marker.boundingBox();
  await touch("touchStart", [0]);
  await touch("touchMove", [-65]);
  await touch("touchEnd", []);
  assert.ok((await marker.boundingBox()).x < start.x - 25);
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await page.getByRole("button", { name: "Default view" }).click();
  await page.getByRole("button", { name: "Globe view" }).click();
  await page.locator(".globe-loader.hidden").waitFor({ state: "attached" });
  assert.deepEqual(assets.sort(), ["/globe/boundaries.json", "/globe/earth-mobile.webp"]);
});
