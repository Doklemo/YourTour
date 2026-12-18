import type { CountryFeature } from "./MobileGlobe";

let borders: Promise<CountryFeature[]> | undefined;
let texture: Promise<HTMLImageElement> | undefined;

export function loadBorders() {
  return borders ??= fetch("/globe/boundaries.json", { signal: AbortSignal.timeout(12000) })
    .then(async response => {
      if (!response.ok) throw new Error("Country boundaries unavailable");
      const { features } = await response.json();
      if (!features?.length) throw new Error("Missing country boundaries");
      return features as CountryFeature[];
    }).catch(error => {
      borders = undefined;
      throw error;
    });
}

export function loadTexture() {
  return texture ??= new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const timer = setTimeout(() => reject(new Error("Earth texture timed out")), 12000);
    image.onload = () => { clearTimeout(timer); resolve(image); };
    image.onerror = () => { clearTimeout(timer); reject(new Error("Earth texture unavailable")); };
    image.src = "/globe/earth-mobile.webp";
  }).catch(error => {
    texture = undefined;
    throw error;
  });
}

export function prepareMobileGlobe() {
  if (!matchMedia("(max-width: 799px)").matches) return;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (connection?.saveData || (connection?.effectiveType && connection.effectiveType !== "4g")) return;
  const warm = () => {
    if (document.visibilityState === "visible") void Promise.allSettled([loadBorders(), loadTexture()]);
  };
  let idle: number | undefined;
  const timer = window.setTimeout(() => {
    if (window.requestIdleCallback) idle = window.requestIdleCallback(warm);
    else warm();
  }, 1200);
  return () => {
    clearTimeout(timer);
    if (idle !== undefined) window.cancelIdleCallback(idle);
  };
}
