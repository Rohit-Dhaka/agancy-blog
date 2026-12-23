import {  Clock, X, ArrowRight, Check, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Avatar } from "@/features/blog/components/blog-card";
import { BlogSlider } from "@/features/blog/components/blog-slider";
import { FloatingAuthor } from "@/features/blog/components/floating-author";
import { PostContent } from "@/features/reader/components/post-content";

import { ShareButtons } from "@/features/blog/components/share-buttons";
import { TableOfContents } from "@/features/reader/components/table-of-contents";
import { ViewCount } from "@/features/blog/components/view-count";
import { getPost, getSlugs } from "@/lib/api";
import { SITE_NAME, SITE_URL, WEBSITE_URL } from "@/lib/config";
import { indexHeadings } from "@/lib/content";
import { cloudUrl, formatDate } from "@/lib/format";
import { BookmarkButton } from "@/features/bookmarks/components/bookmark-button";
import { SelectionToolbar } from "@/features/reader/components/selection-toolbar";
import { ListenButton } from "@/features/reader/components/listen-button";
import { ReadingSettings } from "@/features/reader/components/reading-settings";
import { SavedLink } from "@/features/bookmarks/components/saved-link";
import Container from "@/components/ui/Container";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

// Pages of existing posts are built ahead of time. If the API is down at build time, they are built on the first visit.
export async function generateStaticParams() {
  try {
    const { posts } = await getSlugs();
    return posts.map((post) => ({ slug: post.slug }));
  } catch (error) {
    console.warn("generateStaticParams: could not load slugs", error);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPost(slug);
  if (!result || "redirectTo" in result) return {};

  const { post } = result;
  const title = post.seo.metaTitle || post.title;
  const description = post.seo.metaDescription || post.excerpt || undefined;
  const image = post.seo.ogImage ?? post.coverImage;
  const images = image
    ? [
        {
          url: cloudUrl(image.url, "c_fill,w_1200,h_630,f_auto,q_auto"),
          width: 1200,
          height: 630,
        },
      ]
    : undefined;

  return {
    title,
    description,
    alternates: { canonical: `/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors:
        post.authors.length > 0
          ? post.authors.map((author) => author.name)
          : undefined,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images?.map((item) => item.url),
    },
  };
}

const CTA_POINTS = ["Website development", "Mobile apps and software", "SEO and speed optimization"];

function CtaCard({ compact = false }: { compact?: boolean }) {
  return (
    <section
      aria-label="Start a project"
      className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary to-foreground p-5 text-primary-foreground shadow-lg"
    >
      {/* Soft glow shapes in the background */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 -z-10 size-40 rounded-full bg-canvas/20 blur-2xl motion-safe:animate-pulse"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-8 -z-10 size-36 rounded-full bg-canvas/10 blur-2xl"
      />

      <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas/20 px-3 py-1 text-xs font-medium backdrop-blur-sm">
        <Sparkles className="size-3.5" aria-hidden="true" />
        Free consultation
      </span>

      <h2 className="mt-3 font-heading text-xl font-bold leading-tight">
        Need a website like this?
      </h2>
      <p className="mt-1.5 text-sm text-primary-foreground/85">
        Tell us your idea. Our team will get back to you with a clear plan.
      </p>

      {!compact && (
        <ul className="mt-4 space-y-2 text-sm">
          {CTA_POINTS.map((point) => (
            <li key={point} className="flex items-center gap-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-canvas/20">
                <Check className="size-3" aria-hidden="true" />
              </span>
              {point}
            </li>
          ))}
        </ul>
      )}

      <a
        href={`${WEBSITE_URL}/contact`}
        className="group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-canvas px-4 py-2.5 text-sm font-semibold text-primary shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
      >
        Start your project
        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
      </a>
    </section>
  );
}

/* ---------- Share card ---------- */
function ShareCard({ url, title }: { url: string; title: string }) {
  return (
    <section
      aria-label="Share this article"
      className="rounded-2xl border border-default p-3"
    >
      <h2 className="mb-2 font-heading text-sm font-bold">
        Share this article
      </h2>
      <ShareButtons url={url} title={title} />
    </section>
  );
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const result = await getPost(slug);

  if (!result) notFound();
  // The slug was changed in the software. The old link moves to the new one.
  if ("redirectTo" in result) permanentRedirect(`/${result.redirectTo}`);

  const { post, related } = result;
  const { headings, ids } = indexHeadings(post.content);
  const url = `${SITE_URL}/${post.slug}`;
  const cover = post.coverImage;

  const coverWidth = Math.min(cover?.width ?? 1200, 1400);
  const coverHeight = Math.round(
    (coverWidth * (cover?.height ?? 675)) / (cover?.width ?? 1200),
  );

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.seo.metaDescription || post.excerpt,
      image: cover
        ? [cloudUrl(cover.url, "c_limit,w_1400,f_auto,q_auto")]
        : undefined,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author:
        post.authors.length > 0
          ? post.authors.map((author) => ({
              "@type": "Person",
              name: author.name,
              jobTitle: author.role,
            }))
          : undefined,
      publisher: { "@type": "Organization", name: SITE_NAME },
      mainEntityOfPage: url,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Blog", item: SITE_URL },
        ...(post.category
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: post.category.name,
                item: `${SITE_URL}/?category=${post.category.slug}`,
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: post.category ? 3 : 2,
          name: post.title,
          item: url,
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so the text can never close the script tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Container className="py-6 sm:py-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-muted"
        >
          <Link href="/" className="hover:text-primary">
            Blog
          </Link>
          {post.category && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={`/?category=${post.category.slug}`}
                className="hover:text-primary"
              >
                {post.category.name}
              </Link>
            </>
          )}
        </nav>

        {/* Left: sirf blog. Right (sirf desktop): author, contents, CTA, share */}
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <article className="min-w-0">
            <header className="space-y-5">
              {post.category && (
                <Link
                  href={`/?category=${post.category.slug}`}
                  className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase hover:bg-primary hover:text-primary-foreground"
                >
                  {post.category.name}
                </Link>
              )}

              <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight text-balance break-words md:text-5xl md:leading-[1.15]">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="text-lg leading-relaxed text-muted md:text-xl">
                  {post.excerpt}
                </p>
              )}

           <div className="flex items-center justify-between gap-3 text-sm text-muted">
  <div className="flex items-center gap-2">
    <span className="inline-flex items-center gap-1">
      <Clock className="size-4" aria-hidden="true" />
      {post.readingTimeMinutes} min
    </span>
    <span aria-hidden="true">·</span>
    <ViewCount slug={post.slug} initial={post.views} />
  </div>

  <div className="flex items-center gap-1">
    <BookmarkButton slug={post.slug} title={post.title} variant="full" />
    <ListenButton targetId="post-content" title={post.title} />
  </div>
</div>
            </header>

            {cover && (
              <Image
                src={cloudUrl(cover.url, "c_limit,w_1400,f_auto,q_auto")}
                alt={cover.alt || post.title}
                width={coverWidth}
                height={coverHeight}
                priority
                unoptimized
                sizes="(min-width: 1024px) 760px, 100vw"
                className="mt-8 h-auto w-full rounded-2xl"
              />
            )}
            {post.summary && (
              <div key={post.slug}>
                <input
                  id="close-summary"
                  type="checkbox"
                  aria-label="Close quick summary"
                  className="peer sr-only"
                />
                <section
                  aria-labelledby="summary-heading"
                  className="mt-8 rounded-2xl border border-default bg-surface p-5 peer-checked:hidden peer-focus-visible:ring-2 peer-focus-visible:ring-primary"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2
                      id="summary-heading"
                      className="font-heading text-base font-bold"
                    >
                      Quick summary
                    </h2>
                    <label
                      htmlFor="close-summary"
                      title="Close"
                      className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-primary/10 hover:text-primary"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </label>
                  </div>
                  <p className="mt-2 text-muted">{post.summary}</p>
                </section>
              </div>
            )}
            <div className="mt-8">
              <PostContent doc={post.content} ids={ids} />
            </div>

            {/* Blog ke neeche: sirf tags */}
            {post.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-default pt-6">
                <span className="text-sm font-semibold">Tags:</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag.slug}
                    href={`/?q=${encodeURIComponent(tag.name)}`}
                    className="rounded-full bg-surface px-3 py-1 text-sm text-muted hover:bg-primary hover:text-primary-foreground"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Sirf mobile/tablet: share card aur CTA card blog ke neeche */}
            <div className="mt-8 space-y-6 lg:hidden">
              <ShareCard url={url} title={post.title} />
              <CtaCard compact />
            </div>
          </article>

          {/* Sirf desktop: sticky sidebar. Scrollbar chhupa hai, zyada lamba ho to andar scroll hota hai */}
          <aside
            aria-label="Article details"
            className="hidden space-y-3 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <section
    aria-labelledby="article-authors"
    className="rounded-2xl border border-default bg-surface p-4"
  >
    <h2
      id="article-authors"
      className="text-xs font-semibold uppercase tracking-wide text-muted"
    >
      {post.authors.length > 1 ? "Authors" : "Written by"}
    </h2>

    {post.authors.length === 0 ? (
      <p className="mt-3 font-heading text-base font-bold text-foreground">
        {SITE_NAME}
      </p>
    ) : (
      <ul className="mt-3 space-y-3">
        {post.authors.map((author) => (
          <li key={author.slug} className="flex items-center gap-3">
            <span className="inline-flex shrink-0 rounded-full ring-2 ring-primary/20">
              <Avatar author={author} size={44} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-foreground">
                {author.name}
              </p>
              {author.role && (
                <p className="mt-0.5 truncate text-xs text-muted">
                  {author.role}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    )}
  </section>

            {/* 2. Table of contents */}
            <TableOfContents headings={headings} />

            {/* 3. Need a website card */}
            <CtaCard />

            {/* 4. Share */}
            <ShareCard url={url} title={post.title} />
          </aside>
        </div>
      </Container>

      {/* Sabse neeche, poori width: related blogs ka slider */}
      {related.length > 0 && (
        <section
          aria-labelledby="related-heading"
          className="border-t border-default bg-surface py-12"
        >
          <Container className="px-4">
            <h2
              id="related-heading"
              className="mb-6 font-heading text-2xl font-bold"
            >
              Related articles
            </h2>
            <BlogSlider posts={related} variant="related" />
          </Container>
        </section>
      )}

      {/* Mobile: draggable author, progress ring, percent aur contents ka arrow */}
      <FloatingAuthor author={post.authors[0]} headings={headings} />
      <SelectionToolbar targetId="post-content" title={post.title} url={url} />
      
    </>
  );
}
