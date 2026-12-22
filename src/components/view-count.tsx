"use client";

import { Eye } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Read here directly, because this file runs in the browser
const API_URL = process.env.NEXT_PUBLIC_API_URL;
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export function ViewCount({ slug, initial }: { slug: string; initial: number }) {
  const [views, setViews] = useState(initial);
  const sent = useRef(false);

  // One view per person per browser session
  useEffect(() => {
    if (sent.current || !API_URL) return;
    sent.current = true;

    const key = `viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage is blocked: the view is simply counted again next time
    }

    fetch(`${API_URL}/public/blog/posts/${encodeURIComponent(slug)}/view`, { method: "POST" })
      .then((response) => (response.ok ? response.json() : null))
      .then((json: { data?: { views?: number } } | null) => {
        if (typeof json?.data?.views === "number") setViews(json.data.views);
      })
      .catch(() => {
        // A failed count is not worth an error message
      });
  }, [slug]);

  if (views <= 0) return null;

  return (
    <span className="inline-flex items-center gap-1">
      <Eye className="size-4" aria-hidden="true" />
      {compact.format(views)} {views === 1 ? "view" : "views"}
    </span>
  );
}