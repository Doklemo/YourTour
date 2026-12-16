"use client";

import { useEffect } from "react";

export function Monitoring() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    const sent = new Set<string>();
    function report(event: string, value = 1) {
      if (sent.has(event)) return;
      sent.add(event);
      const page = location.pathname.startsWith("/destinations/") ? "details" : "home";
      navigator.sendBeacon?.("/api/metrics", JSON.stringify({ event, page, value }));
    }
    const failure = () => report("client_error");
    const rejection = () => report("unhandled_rejection");
    const resource = (event: Event) => {
      if (event.target instanceof HTMLImageElement) report("image_error");
    };
    const timing = () => {
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      if (navigation) report("ttfb_ms", Math.round(navigation.responseStart));
      const paint = performance.getEntriesByName("first-contentful-paint")[0];
      if (paint) report("fcp_ms", Math.round(paint.startTime));
    };
    window.addEventListener("error", failure);
    window.addEventListener("unhandledrejection", rejection);
    document.addEventListener("error", resource, true);
    window.addEventListener("pagehide", timing);
    const timer = window.setTimeout(timing, 3000);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("error", failure);
      window.removeEventListener("unhandledrejection", rejection);
      document.removeEventListener("error", resource, true);
      window.removeEventListener("pagehide", timing);
    };
  }, []);
  return null;
}
