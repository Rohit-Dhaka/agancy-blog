"use client";

import { Bookmark } from "lucide-react";
import Link from "next/link";
import { useBookmarks } from "@/features/bookmarks/lib/bookmarks";

export function SavedLink() {
  const { slugs } = useBookmarks();
  const count = slugs.length;

  return (
    <Link
      href="/saved"
      aria-label={count > 0 ? `Saved articles (${count})` : "Saved articles"}
      className="relative grid size-10 place-items-center rounded-lg hover:bg-surface"
    >
      <Bookmark className="size-5" aria-hidden="true" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] leading-4 font-bold text-primary-foreground"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}