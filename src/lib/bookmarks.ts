"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "saved-articles";
const EVENT = "saved-articles-change";
const MAX_SAVED = 200;

// Every button, the header count and the Saved page read the same list, and other browser tabs stay in sync
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

function getSnapshot(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

const getServerSnapshot = () => "[]";

function parse(raw: string): string[] {
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function useBookmarks() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const slugs = useMemo(() => parse(raw), [raw]);

  // The newest saved article comes first
  const toggle = useCallback((slug: string) => {
    const current = parse(getSnapshot());
    const next = current.includes(slug) ? current.filter((item) => item !== slug) : [slug, ...current].slice(0, MAX_SAVED);

    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage is blocked (for example a private window): nothing can be saved
      return;
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { slugs, has: (slug: string) => slugs.includes(slug), toggle };
}

// false while the page is being built on the server, true in the browser
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}