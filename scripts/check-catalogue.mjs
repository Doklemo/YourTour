import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const countries = JSON.parse(await readFile(new URL("../app/catalogue.json", import.meta.url)));
const photos = JSON.parse(await readFile(new URL("../app/destination-photos.json", import.meta.url)));
const ids = new Set();
const codes = new Set();
const months = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec";
const season = new RegExp(`^(${months}) — (${months})$`);
function check(record, fields) {
  assert.match(record.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert(!ids.has(record.id), "Duplicate ID " + record.id);
  ids.add(record.id);
  for (const key of fields) {
    assert(typeof record[key] === "string" && record[key].trim(), record.id + " missing " + key);
  }
}
assert(countries.length);
for (const country of countries) {
  check(country, ["name", "tagline", "language", "currency", "mainAirport", "entryNote", "healthNote", "connectivity"]);
  assert.match(country.isoA2, /^[A-Z]{2}$/);
  assert.match(country.isoA3, /^[A-Z]{3}$/);
  for (const code of [country.isoA2, country.isoA3]) {
    assert(!codes.has(code), "Duplicate ISO code " + code);
    codes.add(code);
  }
  assert(Number.isFinite(country.latitude) && Math.abs(country.latitude) <= 90, country.id);
  assert(Number.isFinite(country.longitude) && Math.abs(country.longitude) <= 180, country.id);
  assert(country.destinations.length, country.id);
  for (const place of country.destinations) {
    const gallery = photos[place.id];
    assert(gallery?.length, "Missing reviewed cover for " + place.id);
    assert.equal(new Set(gallery.map(p => p.file)).size, gallery.length, "Duplicate photo for " + place.id);
    for (const [index, photo] of gallery.entries()) {
      if (photo.file.startsWith("/")) {
        assert.match(photo.file, /^\/(home|destinations)\/[\w-]+\.(jpg|png)$/);
        await readFile(new URL("../public" + photo.file, import.meta.url));
      } else {
        assert(photo.artist?.trim(), "Missing photographer credit for " + place.id);
        assert.match(photo.file, /^[a-f0-9]\/[a-f0-9]{2}\/[^/?#]+\.jpe?g$/i);
        assert(photo.width >= (index ? 500 : 800), "Small photo for " + place.id);
      }
    }
    check(place, ["name", "region", "eyebrow", "description", "story", "duration", "bestTime"]);
    assert.match(place.bestTime, season, place.id);
    assert(place.activities.length && place.activities.every(a => typeof a === "string" && a.trim()), place.id);
    for (const price of [place.travelCost, place.dailyCost]) {
      assert(Number.isFinite(price) && price > 0, "Invalid cost " + place.id);
    }
    if (place.theme) assert.match(place.theme, /^(city|heritage|coast|mountain|wildlife|desert|island|nature)$/);
  }
}
console.log(`Validated ${countries.length} countries and ${ids.size - countries.length} destinations`);
