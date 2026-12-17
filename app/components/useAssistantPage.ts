"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

const changeEvent = "yourtour-assistant-view";
const historyKey = "yourtourAssistantPage";

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(changeEvent, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

function isAssistantPage() {
  return new URLSearchParams(window.location.search).get("assistant") === "1";
}

const serverSnapshot = () => false;

export function useAssistantPage(launchRef: RefObject<HTMLButtonElement | null>) {
  const open = useSyncExternalStore(subscribe, isAssistantPage, serverSnapshot);
  const previousScroll = useRef<number | null>(null);

  useEffect(() => {
    if (open || previousScroll.current === null) return;
    const top = previousScroll.current;
    const frame = window.requestAnimationFrame(() => {
      previousScroll.current = null;
      window.scrollTo({ top, behavior: "instant" });
      launchRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [launchRef, open]);

  function show() {
    if (isAssistantPage()) return;
    previousScroll.current = window.scrollY;
    const url = new URL(window.location.href);
    url.searchParams.set("assistant", "1");
    window.history.pushState({ [historyKey]: true }, "", url);
    window.dispatchEvent(new Event(changeEvent));
  }

  const back = useCallback(() => {
    if (window.history.state?.[historyKey]) {
      window.history.back();
      return;
    }
    previousScroll.current = 0;
    const url = new URL(window.location.href);
    url.searchParams.delete("assistant");
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(changeEvent));
  }, []);

  return { open, show, back };
}
