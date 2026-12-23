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
        aria-label={saved ? "Remove from saved" : "Save for later"}
        title={saved ? "Remove from saved" : "Save for later"}
        onClick={() => toggle(slug)}
        className={`inline-flex size-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition hover:bg-surface sm:w-auto sm:px-2 ${
          saved ? "text-primary" : "hover:text-primary"
        } ${className}`}
      >
        <Bookmark className={`size-5 sm:size-4 ${saved ? "fill-current" : ""}`} aria-hidden="true" />
        <span className="hidden sm:inline">{saved ? "Saved" : "Save for later"}</span>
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