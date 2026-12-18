"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

import { navigate, subscribeToLocation } from "../navigation";
const historyKey = "yourtourAssistantPage";

function isAssistantPage() {
  return new URLSearchParams(window.location.search).get("assistant") === "1";
}

const serverSnapshot = () => false;

export function useAssistantPage(launchRef: RefObject<HTMLButtonElement | null>) {
  const open = useSyncExternalStore(subscribeToLocation, isAssistantPage, serverSnapshot);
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
    navigate(url.href, { state: { [historyKey]: true } });
  }

  const back = useCallback(() => {
    if (window.history.state?.[historyKey]) {
      window.history.back();
      return;
    }
    previousScroll.current = 0;
    const url = new URL(window.location.href);
    url.searchParams.delete("assistant");
    navigate(url.href, { replace: true });
  }, []);

  return { open, show, back };
}
