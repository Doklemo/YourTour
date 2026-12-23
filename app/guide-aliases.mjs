// A neighbourhood mention should not create a city link, card or trip stop.
// Check the entire exchange because Markdown can split a name from its qualifiers.
export function allowGuideAlias(name, text, context = "") {
  if (name.toLowerCase() !== "roma") return true;
  if (/\b(?:colonia roma|roma (?:norte|sur)|roma[- ]condesa|roma neighbou?rhood)\b/i.test(text)) return false;
  if (/\broma\s*,?\s*(?:in\s+)?(?:italy|italia)\b/i.test(text)) return true;
  const mexico = /\b(?:cdmx|mexico(?:[- ]city)?|méxico|condesa|polanco|chapultepec|coyoac[aá]n)\b/i;
  if (mexico.test(text)) return false;
  return !mexico.test(context) || /\b(?:rome|italy|italia|colosseum|vatican|trevi fountain)\b/i.test(text);
}
