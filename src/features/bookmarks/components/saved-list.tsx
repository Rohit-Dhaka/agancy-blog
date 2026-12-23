"use client";

import { Bookmark } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import type { PostCard } from "@/lib/api";
import { useBookmarks, useHydrated } from "@/features/bookmarks/lib/bookmarks";
import { BlogCard } from "@/features/blog/components/blog-card";

export function SavedList({ posts }: { posts: PostCard[] }) {
  const hydrated = useHydrated();
  const { slugs } = useBookmarks();

  // Keeps the saved order. A post that was deleted since it was saved is skipped.
  const saved = useMemo(() => {
    const bySlug = new Map(posts.map((post) => [post.slug, post]));
    return slugs.flatMap((slug) => {
      const post = bySlug.get(slug);
      return post ? [post] : [];
    });
  }, [posts, slugs]);

  if (!hydrated) {
    return <div aria-hidden="true" className="mt-8 h-64 animate-pulse rounded-3xl bg-surface" />;
  }

  if (saved.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-default px-4 py-16 text-center">
        <Bookmark className="mx-auto size-8 text-muted" aria-hidden="true" />
        <p className="mt-3 font-heading text-lg font-bold">No saved articles yet</p>
        <p className="mt-1 text-sm text-muted">Tap the bookmark on any article to read it later.</p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Browse articles
        </Link>
      </div>
    );
  }

  return (
    <>
      <p role="status" className="mt-6 text-sm text-muted">
        {saved.length} saved {saved.length === 1 ? "article" : "articles"}
      </p>
      <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((post) => (
          <li key={post.slug}>
            <BlogCard post={post} />
          </li>
        ))}
      </ul>
    </>
  );
}