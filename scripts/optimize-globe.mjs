import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Rebuild compact globe assets after updating the source texture or borders.
const asset = name => new URL("../public/globe/" + name, import.meta.url);
const { features } = JSON.parse(await readFile(asset("countries.geojson"), "utf8"));
const boundaries = features.map(({ properties: { ADMIN, ADM0_A3 }, geometry }) =>
  ({ properties: { ADMIN, ADM0_A3 }, geometry }));
// Four decimal places keep shared vertices aligned to within about 11 metres.
await writeFile(asset("boundaries.json"), JSON.stringify({ features: boundaries },
  (_, value) => typeof value === "number" ? Number(value.toFixed(4)) : value));
const texture = await sharp(await readFile(asset("earth-blue-marble.jpg")))
  .resize(1536, 768).webp({ quality: 82 }).toBuffer();
await writeFile(asset("earth-mobile.webp"), texture);
