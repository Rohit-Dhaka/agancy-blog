"use client";

import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Container from "@/components/ui/Container";
import {
  Suspense,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { PostCard } from "@/lib/api";
import { BlogCard } from "@/features/blog/components/blog-card";
import { BlogSlider } from "@/features/blog/components/blog-slider";

export interface CategoryInfo {
  slug: string;
  name: string;
  count: number;
}

interface BlogHomeProps {
  posts: PostCard[];
  categories: CategoryInfo[];
}

const STEP = 6;

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Every word must be found. Title matches rank first, then category/tags/author, then the description.
function runSearch(posts: PostCard[], query: string): PostCard[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const scored = posts.flatMap((post) => {
    const title = normalize(post.title);
    const meta = normalize(
      [
        post.category?.name,
        ...post.authors.map((author) => author.name),
        ...post.tags.map((tag) => tag.name),
      ]
        .filter(Boolean)
        .join(" "),
    );
    const excerpt = normalize(post.excerpt ?? "");

    let score = 0;
    for (const term of terms) {
      const inTitle = title.includes(term);
      const inMeta = meta.includes(term);
      const inExcerpt = excerpt.includes(term);
      if (!inTitle && !inMeta && !inExcerpt) return [];
      score += (inTitle ? 3 : 0) + (inMeta ? 2 : 0) + (inExcerpt ? 1 : 0);
    }
    return [{ post, score }];
  });

  // The sort is stable, so equal scores stay newest first
  return scored.sort((a, b) => b.score - a.score).map((item) => item.post);
}

// Reads ?q= and ?category= from the address (links from articles). Only this small part waits for the browser.
function UrlParams({
  onChange,
}: {
  onChange: (query: string, category: string) => void;
}) {
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const category = params.get("category") ?? "all";

  useEffect(() => {
    onChange(query, category);
  }, [query, category, onChange]);

  return null;
}

function PostGrid({
  posts,
  highlight,
}: {
  posts: PostCard[];
  highlight?: string[];
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
      {posts.map((post) => (
        <li key={post.slug}>
          <BlogCard post={post} highlight={highlight} />
        </li>
      ))}
    </ul>
  );
}

interface PostSectionProps {
  id: string;
  title: string;
  posts: PostCard[];
  shown: number;
  onMore: () => void;
}

function PostSection({ id, title, posts, shown, onMore }: PostSectionProps) {
  const visible = posts.slice(0, shown);
  const left = posts.length - visible.length;

  return (
    <section aria-labelledby={`section-${id}`} className="mt-8 sm:mt-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2 sm:mb-6">
        <h2
          id={`section-${id}`}
          className="font-heading text-xl font-bold sm:text-2xl md:text-3xl"
        >
          {title}
        </h2>
        <span className="text-sm text-muted">
          {posts.length} {posts.length === 1 ? "article" : "articles"}
        </span>
      </div>

      <PostGrid posts={visible} />

      {left > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onMore}
            className="w-full rounded-full border border-primary px-6 py-2.5 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground sm:w-auto"
          >
            Show more ({left} left)
          </button>
        </div>
      )}
    </section>
  );
}

export function BlogHome({ posts, categories }: BlogHomeProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [shown, setShown] = useState<Record<string, number>>({});
  const searchInput = useRef<HTMLInputElement>(null);

  // The results follow the typing without blocking it
  const deferredQuery = useDeferredValue(query);
  const searching = deferredQuery.trim() !== "";
  const results = useMemo(
    () => runSearch(posts, deferredQuery),
    [posts, deferredQuery],
  );
  const highlight = searching ? deferredQuery.trim().split(/\s+/) : [];

  const byCategory = useMemo(() => {
    const map = new Map<string, PostCard[]>();
    for (const post of posts) {
      if (!post.category) continue;
      map.set(post.category.slug, [
        ...(map.get(post.category.slug) ?? []),
        post,
      ]);
    }
    return map;
  }, [posts]);

  const current = categories.find((item) => item.slug === category);

  // Prev / next arrows for the category tabs (shown only when the tabs do not fit)
  const tabsRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const updateEdges = useCallback(() => {
    const element = tabsRef.current;
    if (!element) return;
    setEdges({
      left: element.scrollLeft > 4,
      right: element.scrollLeft + element.clientWidth < element.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const element = tabsRef.current;
    if (!element) return;

    updateEdges();
    element.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      element.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
    };
  }, [updateEdges, searching, categories]);

  function scrollTabs(direction: -1 | 1) {
    const element = tabsRef.current;
    element?.scrollBy({
      left: direction * element.clientWidth * 0.7,
      behavior: "smooth",
    });
  }

  // The selected tab comes to the middle of the tab bar (only the bar scrolls, not the page)
  useEffect(() => {
    const bar = tabsRef.current;
    const tab = document.getElementById(
      `tab-${current ? current.slug : "all"}`,
    );
    if (!bar || !tab) return;
    bar.scrollTo({
      left: tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2,
      behavior: "smooth",
    });
  }, [current]);

  const applyUrl = useCallback(
    (urlQuery: string, urlCategory: string) => {
      const valid = categories.some((item) => item.slug === urlCategory);
      setQuery(urlQuery);
      setCategory(valid ? urlCategory : "all");

      // A link from an article opens the right category and scrolls to the tabs
      if (valid) {
        window.setTimeout(
          () =>
            document
              .getElementById("browse")
              ?.scrollIntoView({ behavior: "smooth" }),
          150,
        );
      }
    },
    [categories],
  );

  // "/" jumps to the search box
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey)
        return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      )
        return;

      event.preventDefault();
      searchInput.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function showMore(id: string) {
    setShown((previous) => ({
      ...previous,
      [id]: (previous[id] ?? STEP) + STEP,
    }));
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const ids = ["all", ...categories.map((item) => item.slug)];
    const index = Math.max(0, ids.indexOf(category));
    let next = index;

    if (event.key === "ArrowRight") next = (index + 1) % ids.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + ids.length) % ids.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = ids.length - 1;
    else return;

    event.preventDefault();
    setCategory(ids[next]);
    document.getElementById(`tab-${ids[next]}`)?.focus();
  }

  return (
    <Container className="py-6 sm:py-8">
      <Suspense fallback={null}>
        <UrlParams onChange={applyUrl} />
      </Suspense>

      {/* Search */}
      <div role="search" className="relative">
        <label htmlFor="blog-search" className="sr-only">
          Search articles
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          ref={searchInput}
          id="blog-search"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          maxLength={60}
          placeholder="Search articles by title, topic, tag ..."
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && setQuery("")}
          className="h-12 w-full rounded-xl border border-default bg-canvas pr-14 pl-12 outline-none focus:border-primary sm:pr-24 sm:pl-14"
        />
        <div className="absolute top-1/2 right-4 flex -translate-y-1/2 items-center gap-2">
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                searchInput.current?.focus();
              }}
              className="rounded-full p-1.5 text-muted hover:bg-surface hover:text-foreground"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="hidden rounded-md border border-default px-2 py-0.5 text-xs text-muted sm:block"
            >
              /
            </kbd>
          )}
        </div>
      </div>

      {searching ? (
        <section aria-label="Search results" className="mt-6">
          <p
            role="status"
            aria-live="polite"
            className="mb-6 text-sm text-muted"
          >
            {results.length} {results.length === 1 ? "result" : "results"} for
            &ldquo;{deferredQuery.trim()}&rdquo;
          </p>

          {results.length > 0 ? (
            <PostGrid posts={results} highlight={highlight} />
          ) : (
            <div className="rounded-2xl border border-dashed border-default px-4 py-14 text-center">
              <p className="font-heading text-lg font-bold">
                No articles found
              </p>
              <p className="mt-1 text-sm text-muted">
                Check the spelling or browse a category instead.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {categories.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setCategory(item.slug);
                    }}
                    className="rounded-full border border-default px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <>
          <section aria-label="Featured articles" className="mt-8">
            <BlogSlider posts={posts.slice(0, 6)} variant="hero" />
          </section>

          {/* Category tabs: they stick below the header while the page scrolls */}
          <div
            id="browse"
            className="sticky top-20 z-20 mt-8 scroll-mt-24 py-3  sm:mt-14"
          >
            <div className="mx-auto flex w-full items-center gap-1 rounded-full border border-default bg-canvas p-1.5 shadow-lg shadow-black/5 md:w-4/5 lg:w-3/5">
              <button
                type="button"
                aria-label="Previous categories"
                disabled={!edges.left}
                onClick={() => scrollTabs(-1)}
                className="grid size-8 shrink-0 place-items-center text-muted transition hover:text-primary disabled:opacity-30 sm:size-10"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>

              <div
                ref={tabsRef}
                role="tablist"
                aria-label="Blog categories"
                onKeyDown={onTabKeyDown}
                className="relative flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {[
                  { slug: "all", name: "All", count: posts.length },
                  ...categories,
                ].map((item) => {
                  const selected =
                    item.slug === (current ? current.slug : "all");
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      role="tab"
                      id={`tab-${item.slug}`}
                      aria-selected={selected}
                      aria-controls="blog-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setCategory(item.slug)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                        selected
                          ? "bg-gradient-to-r from-primary to-primary/70 text-primary-foreground shadow-md shadow-primary/30"
                          : "text-muted hover:bg-primary/10 hover:text-primary"
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Next categories"
                disabled={!edges.right}
                onClick={() => scrollTabs(1)}
                className="grid size-8 shrink-0 place-items-center text-muted transition hover:text-primary disabled:opacity-30 sm:size-10"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            role="tabpanel"
            id="blog-panel"
            aria-labelledby={`tab-${current ? current.slug : "all"}`}
          >
            {current ? (
              <PostSection
                id={current.slug}
                title={current.name}
                posts={byCategory.get(current.slug) ?? []}
                shown={shown[current.slug] ?? STEP}
                onMore={() => showMore(current.slug)}
              />
            ) : (
              <>
                <PostSection
                  id="latest"
                  title="Latest Blogs"
                  posts={posts.slice(0, STEP)}
                  shown={STEP}
                  onMore={() => undefined}
                />
                {categories.map((item) => {
                  const list = byCategory.get(item.slug) ?? [];
                  if (list.length === 0) return null;

                  return (
                    <PostSection
                      key={item.slug}
                      id={item.slug}
                      title={item.name}
                      posts={list}
                      shown={shown[item.slug] ?? STEP}
                      onMore={() => showMore(item.slug)}
                    />
                  );
                })}
              </>
            )}
          </div>
        </>
      )}
    </Container>
  );
}
