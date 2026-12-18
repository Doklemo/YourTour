"use client";

import type { ComponentProps } from "react";

// Both Next entry points serve the same client screens. Only navigate locally
// between those screens. Reloads and opening a new tab still use the real URL.
const change = "yourtour-location";

export function subscribeToLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
  window.addEventListener(change, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("hashchange", callback);
    window.removeEventListener(change, callback);
  };
}

export function navigate(href: string, options: { replace?: boolean; state?: object } = {}) {
  const url = new URL(href, window.location.href);
  if (url.origin !== location.origin || (url.pathname !== "/" && !/^\/destinations\/[^/]+$/.test(url.pathname))) {
    location.assign(href);
    return;
  }
  if (options.replace) history.replaceState(options.state ?? null, "", url);
  else if (url.href !== location.href) history.pushState(options.state ?? null, "", url);
  window.dispatchEvent(new Event(change));
  if (!options.replace) window.scrollTo({ top: 0, behavior: "instant" });
}

export function AppLink({ href, onClick, ...props }: ComponentProps<"a"> & { href: string }) {
  return <a {...props} href={href} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || props.download || props.target) return;
    event.preventDefault();
    navigate(href);
  }} />;
}
