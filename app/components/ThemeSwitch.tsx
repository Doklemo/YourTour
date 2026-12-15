"use client";

import { useSyncExternalStore } from "react";

const themeKey = "yourtour-theme";
const themeEvent = "yourtour-theme-changed";

function subscribe(callback: () => void) {
  function syncTheme(event: StorageEvent) {
    if (event.key !== themeKey && event.key !== null) return;
    document.documentElement.dataset.theme = event.newValue === "dark" ? "dark" : "light";
    callback();
  }

  window.addEventListener(themeEvent, callback);
  window.addEventListener("storage", syncTheme);
  return () => {
    window.removeEventListener(themeEvent, callback);
    window.removeEventListener("storage", syncTheme);
  };
}

const isDarkTheme = () => document.documentElement.dataset.theme === "dark";
const serverTheme = () => false;

export function ThemeSwitch() {
  const dark = useSyncExternalStore(subscribe, isDarkTheme, serverTheme);

  function toggleTheme() {
    const theme = isDarkTheme() ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The selected theme still applies on this page.
    }
    window.dispatchEvent(new Event(themeEvent));
  }

  return (
    <button
      className="theme-switch"
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
    >
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
          </>
        ) : <path d="M19.9 15.4A8.5 8.5 0 0 1 8.6 4.1a8.5 8.5 0 1 0 11.3 11.3Z" />}
      </svg>
    </button>
  );
}
