"use client";

import { useSyncExternalStore } from "react";

const key = "yourtour-favorites";
const change = "yourtour-preferences";
const empty = () => "[]";

function read() {
  try {
    return window.localStorage.getItem(key) ?? empty();
  } catch {
    return empty();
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
  let favorites: string[] = [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) favorites = parsed.filter((id): id is string => typeof id === "string");
  } catch {
    // Treat an invalid stored value as an empty list.
  }

  function toggleFavorite(id: string) {
    try {
      const next = favorites.includes(id) ? favorites.filter((favorite) => favorite !== id) : [...favorites, id];
      window.localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(change));
    } catch {
      // The list stays unchanged if storage is unavailable.
    }
  }

  return { favorites, toggleFavorite };
}
