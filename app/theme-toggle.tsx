"use client";

import { useSyncExternalStore } from "react";
import UiIcon from "./ui-icon";

type Theme = "dark" | "light";

const storageKey = "ift-color-scheme";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerTheme(): Theme {
  return "dark";
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  function basculer() {
    const nextTheme: Theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;

    try {
      window.localStorage.setItem(storageKey, nextTheme);
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== "SecurityError") throw error;
    }
  }

  const isDark = theme === "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={basculer}
      aria-label={`Activer le thème ${isDark ? "clair" : "sombre"}`}
      title={`Activer le thème ${isDark ? "clair" : "sombre"}`}
    >
      <UiIcon name={isDark ? "sun" : "moon"} size={17} />
      <span>{isDark ? "Clair" : "Sombre"}</span>
    </button>
  );
}
