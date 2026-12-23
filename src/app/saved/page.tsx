import type { Metadata } from "next";
import { SavedList } from "@/features/bookmarks/components/saved-list";
import { getAllPosts } from "@/lib/api";

export const revalidate = 3600;

// A private list of the reader, so search engines should not index it
export const metadata: Metadata = {
  title: "Saved articles",
  robots: { index: false, follow: true },
};

export default async function SavedPage() {
  const posts = await getAllPosts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-heading text-3xl font-bold md:text-4xl">Saved articles</h1>
      <p className="mt-2 text-muted">Your saved articles are kept in this browser only.</p>
      <SavedList posts={posts} />
    </div>
  );
}