"use client";

import { useEffect, useSyncExternalStore } from "react";

import {
  THEME_LABELS,
  THEME_STORAGE_KEY,
  isDarkTheme,
  nextTheme,
  parseTheme,
  type Theme,
} from "@/lib/theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): Theme {
  try {
    return parseTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

function getServerSnapshot(): Theme {
  return "system";
}

function applyTheme(theme: Theme) {
  const dark = isDarkTheme(theme, window.matchMedia(DARK_QUERY).matches);

  document.documentElement.classList.toggle("dark", dark);
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sem armazenamento (modo privado, por exemplo): a escolha vale só nesta página.
  }

  applyTheme(theme);
  listeners.forEach((listener) => listener());
}

const ICON_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-5 w-5",
  "aria-hidden": true,
} as const;

function ThemeIcon({ theme }: { theme: Theme }) {
  if (theme === "light") {
    return (
      <svg {...ICON_PROPS}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }

  if (theme === "dark") {
    return (
      <svg {...ICON_PROPS}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    );
  }

  return (
    <svg {...ICON_PROPS}>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // No modo "Sistema", acompanha as mudanças do tema do computador/telemóvel.
  useEffect(() => {
    if (theme !== "system") return;

    const query = window.matchMedia(DARK_QUERY);
    const handleChange = () => applyTheme("system");

    query.addEventListener("change", handleChange);

    return () => query.removeEventListener("change", handleChange);
  }, [theme]);

  const next = nextTheme(theme);
  const label = `Tema: ${THEME_LABELS[theme]}. Mudar para ${THEME_LABELS[next]}`;

  return (
    <button
      type="button"
      onClick={() => saveTheme(next)}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
    >
      <ThemeIcon theme={theme} />
    </button>
  );
}
