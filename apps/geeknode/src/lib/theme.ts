import { useCallback, useEffect, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "geeknode:theme";

function readStoredTheme(): Theme | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === "light" || raw === "dark" ? raw : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolveInitialTheme(): Theme {
  return readStoredTheme() ?? systemTheme();
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
}

// Module-scoped store so multiple useTheme consumers stay in sync.
let current: Theme = typeof document !== "undefined"
  ? ((document.documentElement.getAttribute("data-theme") as Theme | null) ?? "light")
  : "light";
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setTheme(next: Theme): void {
  if (next === current) return;
  current = next;
  applyTheme(next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // localStorage unavailable (private mode) — theme still applies for the session.
  }
  listeners.forEach((l) => l());
}

// Hydrates <html data-theme> from storage / system on first mount. Safe to call
// multiple times; only the first invocation does work.
let hydrated = false;
export function hydrateTheme(): void {
  if (hydrated || typeof document === "undefined") return;
  hydrated = true;
  const initial = resolveInitialTheme();
  current = initial;
  applyTheme(initial);
}

export function useTheme(): {
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
} {
  useEffect(() => {
    hydrateTheme();
  }, []);

  const theme = useSyncExternalStore(
    subscribe,
    () => current,
    () => "light" as Theme
  );

  const toggleTheme = useCallback(() => {
    setTheme(current === "light" ? "dark" : "light");
  }, []);

  return { theme, setTheme, toggleTheme };
}
