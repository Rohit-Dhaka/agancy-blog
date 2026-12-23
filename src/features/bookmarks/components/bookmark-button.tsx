"use client";

import { Bookmark } from "lucide-react";
import { useBookmarks } from "@/features/bookmarks/lib/bookmarks";

interface BookmarkButtonProps {
  slug: string;
  title: string;
  // icon = round button on a card, full = button with text on the article page
  variant?: "icon" | "full";
  className?: string;
}

export function BookmarkButton({ slug, title, variant = "icon", className = "" }: BookmarkButtonProps) {
  const { has, toggle } = useBookmarks();
  const saved = has(slug);

  if (variant === "full") {
    return (
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => toggle(slug)}
        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${
          saved ? "border-primary bg-primary text-primary-foreground" : "border-default hover:border-primary hover:text-primary"
        } ${className}`}
      >
        <Bookmark className={`size-4 ${saved ? "fill-current" : ""}`} aria-hidden="true" />
        {saved ? "Saved" : "Save for later"}
      </button>
    );
  }

  const label = saved ? `Remove "${title}" from saved articles` : `Save "${title}" for later`;

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      title={saved ? "Remove from saved" : "Save for later"}
      onClick={() => toggle(slug)}
      className={`grid size-9 place-items-center rounded-full bg-canvas/90 shadow-md backdrop-blur transition hover:bg-canvas ${
        saved ? "text-primary" : "text-foreground"
      } ${className}`}
    >
      <Bookmark className={`size-4 ${saved ? "fill-current" : ""}`} aria-hidden="true" />
    </button>
  );
}