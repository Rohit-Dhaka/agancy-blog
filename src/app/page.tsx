import type { Metadata } from "next";
import { BlogHome } from "@/features/blog/components/blog-home";
import { getAllPosts, getCategories } from "@/lib/api";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/config";

export const revalidate = 3600;

export const metadata: Metadata = {
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [posts, categories] = await Promise.all([getAllPosts(), getCategories()]);

  return (
    <>
      <h1 className="sr-only">{SITE_NAME}: articles and guides</h1>

      {posts.length === 0 ? (
        <p className="mx-auto my-16 max-w-xl rounded-2xl border border-dashed border-default px-4 py-16 text-center text-muted">
          No articles yet. Please check back soon.
        </p>
      ) : (
        <BlogHome
          posts={posts}
          categories={categories.map((category) => ({ slug: category.slug, name: category.name, count: category.postCount }))}
        />
      )}
    </>
  );
}
