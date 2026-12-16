"use client";

import { useState, useSyncExternalStore } from "react";

const key = "yourtour-favorites";
const change = "yourtour-preferences";
const empty = () => "[]";

function read() {
  try {
    return window.localStorage.getItem(key) ?? empty();
  } catch {
    return null;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(change, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(change, callback);
  };
}

export function useFavorites() {
  const value = useSyncExternalStore(subscribe, read, empty);
  const [writeError, setWriteError] = useState(false);
  let unreadable = value === null;
  let favorites: string[] = [];
  try {
    const parsed: unknown = JSON.parse(value ?? empty());
    if (!Array.isArray(parsed)) unreadable = true;
    else favorites = parsed.filter((id): id is string => typeof id === "string");
  } catch {
    unreadable = true;
  }

  async function toggleFavorite(id: string) {
    if (unreadable) return;
    const remove = favorites.includes(id);
    const write = () => {
      // Apply the user's intent to the latest list, even if another tab just wrote.
      const latest: unknown = JSON.parse(window.localStorage.getItem(key) ?? empty());
      if (!Array.isArray(latest)) throw new Error("Invalid saved destinations");
      const next = remove ? latest.filter(item => item !== id) : latest.includes(id) ? latest : [...latest, id];
      window.localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(change));
    };
    try {
      if (navigator.locks) await navigator.locks.request(key, write);
      else write();
      setWriteError(false);
    } catch {
      setWriteError(true);
    }
  }

  const favoriteError = unreadable || writeError
    ? "Saved destinations are unavailable. Check browser storage and try again."
    : "";
  return { favorites, toggleFavorite, favoriteError };
}
