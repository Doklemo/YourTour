import { getDestination } from "./data";
import { planError, type PlanInputs } from "./saved-plans";
import { currencies, origins } from "./travel-defaults";

type Template = PlanInputs & { dayDestinations?: string[] };

// Only send editable trip fields. The fragment stays out of HTTP requests.
export async function shareUrl(id: string, plan: Template) {
  const { originIso, city, days, adults, children, startDate, style, currency, title, itinerary,
    transportOverride, nightlyOverride, dayDestinations } = plan;
  const payload = JSON.stringify({ originIso, city, days, adults, children, startDate, style, currency,
    title, itinerary, transportOverride, nightlyOverride, dayDestinations });
  const stream = new Blob([payload]).stream().pipeThrough(new CompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const data = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(""))
    .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return new URL("/destinations/" + encodeURIComponent(id) + "#trip=1." + data, location.origin).href;
}

export async function readSharedPlan(hash: string, id: string): Promise<Template> {
  const invalid = new Error("Invalid trip link");
  if (!/^#trip=1\.[\w-]{1,320000}$/.test(hash)) throw invalid;
  const bytes = Uint8Array.from(atob(hash.slice(8).replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0));
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
  const decoder = new TextDecoder();
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    if (text.length > 300000) {
      await reader.cancel();
      throw invalid;
    }
  }
  const plan: Template = JSON.parse(text + decoder.decode());
  const { originIso, city, days, itinerary, dayDestinations, startDate, title, currency, style } = plan;
  if (planError({ ...plan, startDate: "" }) || typeof city !== "string" || city.length > 120 ||
    typeof startDate !== "string" || (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) ||
    !origins.some(o => o.isoA2 === originIso) || typeof currency !== "string" || !Object.hasOwn(currencies, currency) ||
    !["Essential", "Comfort", "Premium"].includes(style) || (title !== undefined && (typeof title !== "string" || title.length > 70)) ||
    [plan.transportOverride, plan.nightlyOverride].some(n => n !== undefined && (typeof n !== "string" || n.length > 32)) ||
    (itinerary !== undefined && (!Array.isArray(itinerary) || itinerary.length !== days ||
      itinerary.some(note => typeof note !== "string" || note.length > 1500)))) throw invalid;
  if (dayDestinations !== undefined) {
    if (!Array.isArray(dayDestinations) || dayDestinations.length !== days || dayDestinations[0] !== id ||
      dayDestinations.some(stop => !getDestination(stop)) ||
      dayDestinations.filter((stop, i) => stop !== dayDestinations[i-1]).length !== new Set(dayDestinations).size) throw invalid;
  }
  return { ...plan, checkedItems: [] };
}
