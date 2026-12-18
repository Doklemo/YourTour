import continents from "./origin-continents.json";

const regions = new Intl.DisplayNames("en", { type: "region" });
export const origins = Object.entries(continents).flatMap(([continent, codes]) =>
  codes.map(isoA2 => ({ isoA2, continent, name: regions.of(isoA2) ?? isoA2 }))
).sort((a, b) => a.name.localeCompare(b.name, "en"));

const regionalCurrencies = {
  EUR: "AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV ME NL PT SI SK XK",
  USD: "US EC PR SV TL", XAF: "CF CM CG GA GQ TD", XOF: "BJ BF CI GW ML NE SN TG",
  AUD: "AU", GBP: "GB", CAD: "CA", NZD: "NZ", DKK: "DK GL", CHF: "CH",
  NGN: "NG", GHS: "GH", ZAR: "ZA", KES: "KE", MAD: "MA EH", TZS: "TZ",
  AED: "AE", JPY: "JP", THB: "TH", BRL: "BR", EGP: "EG", IDR: "ID", MXN: "MX",
  TRY: "TR", KRW: "KR", INR: "IN", CNY: "CN", PKR: "PK", BDT: "BD", SAR: "SA",
  SEK: "SE", NOK: "NO", PLN: "PL", CZK: "CZ", RON: "RO", HUF: "HU", ISK: "IS",
  PHP: "PH", VND: "VN", MYR: "MY", ILS: "IL PS", TWD: "TW", QAR: "QA", KWD: "KW",
  UGX: "UG", RWF: "RW", ZMW: "ZM", BWP: "BW", ETB: "ET", DZD: "DZ", TND: "TN",
  COP: "CO", PEN: "PE", ARS: "AR", CLP: "CL", UYU: "UY", JMD: "JM", UAH: "UA",
  SGD: "SG", HKD: "HK", MUR: "MU", BHD: "BH", OMR: "OM", LKR: "LK", NPR: "NP",
};
const labels = new Intl.DisplayNames("en", { type: "currency" });
export const currencies = Object.fromEntries(Object.keys(regionalCurrencies).map(code => [code, { label: labels.of(code) ?? code }]));

export function travelDefaults(headers: Pick<Headers, "get">) {
  const code = headers.get("x-vercel-ip-country")?.toUpperCase();
  const originIso = origins.find(o => o.isoA2 === code)?.isoA2;
  if (!originIso) return { originIso: "NG", city: "Lagos", currency: "NGN" };
  let city = "";
  try {
    city = decodeURIComponent(headers.get("x-vercel-ip-city") ?? "").trim().slice(0, 80);
    if (!/^[\p{L}\p{M} .’'()-]+$/u.test(city)) city = "";
  } catch { /* A missing or malformed city can be entered manually. */ }
  const currency = Object.entries(regionalCurrencies).find(([, codes]) => codes.split(" ").includes(originIso))?.[0] ?? "NGN";
  return { originIso, city, currency };
}
