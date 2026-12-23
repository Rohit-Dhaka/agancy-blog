"use client";

import { useEffect, useState } from "react";
import { getAnnouncement, type Announcement } from "../lib/get-announcement";

const STORAGE_KEY = "announcement-dismissed";
// The bar checks for changes made in the software every minute
const REFRESH_MS = 60_000;
const COLOR = /^#[0-9a-f]{6}$/i;

// Only web links and links inside the site are allowed
function isSafeLink(link?: string | null): link is string {
  if (!link) return false;
  return /^https?:\/\//i.test(link) || (link.startsWith("/") && !link.startsWith("//"));
}

export default function AnnouncementBar() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [closedVersion, setClosedVersion] = useState<string | null>(null);

  // The version the visitor closed last time. A new version (message saved again) shows the bar again
  useEffect(() => {
    try {
      setClosedVersion(localStorage.getItem(STORAGE_KEY));
    } catch {
      // Storage can be blocked by the browser, so the bar simply stays visible
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const data = await getAnnouncement();
      if (!cancelled) setAnnouncement(data);
    }

    void load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  // "Show the bar" is off (the API sends null), backend is down, or the data is not usable: show nothing
  if (!announcement || announcement.isActive === false || !announcement.text) return null;
  if (!COLOR.test(announcement.backgroundColor) || !COLOR.test(announcement.textColor)) return null;

  const { text, linkUrl, linkLabel, backgroundColor, textColor, dismissible, version } = announcement;

  // The visitor closed this exact message before
  if (dismissible && closedVersion === String(version)) return null;

  const href = isSafeLink(linkUrl) ? linkUrl : null;

  function close() {
    setClosedVersion(String(version));
    try {
      localStorage.setItem(STORAGE_KEY, String(version));
    } catch {
      // Not saved: the bar will show again on the next visit
    }
  }

  return (
    <div role="region" aria-label="Announcement" className="relative py-2" style={{ backgroundColor, color: textColor }}>
      <p className={`mx-auto max-w-6xl text-center text-sm ${dismissible ? "px-10" : "px-4"}`}>
        {href && !linkLabel ? (
          <a href={href} className="underline underline-offset-4">
            {text}
          </a>
        ) : (
          text
        )}
        {href && linkLabel && (
          <a
            href={href}
            className="ml-3 inline-block rounded-full border border-current px-3 py-0.5 font-medium hover:underline"
          >
            {linkLabel}
          </a>
        )}
      </p>

      {/* The close button is shown only when "Visitors can close it" is on in the software */}
      {dismissible && (
        <button
          type="button"
          onClick={close}
          aria-label="Close announcement"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-2 hover:opacity-70"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      )}
    </div>
  );
}

