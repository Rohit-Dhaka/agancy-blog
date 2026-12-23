

import { ArrowUpRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Author, PostCard } from "@/lib/api";
import { BookmarkButton } from "@/features/bookmarks/components/bookmark-button";
import { cloudUrl, formatDate, initials } from "@/lib/format";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Marks the searched words inside a text
function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;

  const pattern = new RegExp(`(${terms.map(escapeRegex).join("|")})`, "gi");
  return (
    <>
      {text.split(pattern).map((part, index) =>
        index % 2 === 1 ? (
          <mark key={index} className="rounded bg-primary/20 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export function Avatar({ author, size = 32 }: { author: Author; size?: number }) {
  if (author.photo) {
    return (
      <Image
        src={cloudUrl(author.photo.url, `c_fill,w_${size * 2},h_${size * 2},g_face,f_auto,q_auto`)}
        alt=""
        width={size}
        height={size}
        unoptimized
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary"
      style={{ width: size, height: size }}
    >
      {initials(author.name)}
    </span>
  );
}

interface BlogCardProps {
  post: PostCard;
  // Words to mark in the title and description (search)
  highlight?: string[];
}

export function BlogCard({ post, highlight = [] }: BlogCardProps) {
  const cover = post.coverImage;
  const authorNames = post.authors.map((author) => author.name).join(", ");
  const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

  return (
    <article className={`group flex h-full flex-col rounded-3xl border border-default bg-canvas p-2.5 shadow-sm transition-all duration-500 ${ease} hover:shadow-lg`}>
      {/* Image */}
      <div className="relative isolate overflow-hidden rounded-2xl">
        <Link href={`/${post.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden bg-surface">
          {cover ? (
            <Image
              src={cloudUrl(cover.url, "c_fill,w_800,h_600,f_auto,q_auto")}
              alt=""
              fill
              unoptimized
              className={`object-cover transition-all duration-300 ${ease} `}
            />
          ) : (
            <div className="grid h-full place-items-center bg-primary/15 font-heading text-5xl font-bold text-primary">
              {post.title.charAt(0).toUpperCase()}
            </div>
          )}
          {/* Purple tint */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          {/* Light sweep */}
          <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-(--neutral-0)/40 to-transparent transition-all duration-1000 group-hover:left-[130%]" />
        </Link>

        {post.category && (
          <Link
            href={`/?category=${post.category.slug}`}
            className="absolute top-3 left-3 z-10 max-w-[65%] truncate rounded-full bg-(--neutral-0) px-3 py-1 text-xs font-semibold text-(--neutral-900) shadow-md transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
          >
            {post.category.name}
          </Link>
        )}
        <BookmarkButton slug={post.slug} title={post.title} className="absolute top-3 right-3 z-10" />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 font-heading text-xl leading-snug font-bold">
            <Link href={`/${post.slug}`} className="transition-colors duration-300 group-hover:text-primary">
              <Highlight text={post.title} terms={highlight} />
            </Link>
          </h3>
          <div className="mt-0.5 flex shrink-0 flex-col items-end gap-1.5">
            {post.publishedAt && (
              <span className="rounded-full border border-default px-3 py-1 text-xs text-muted transition-colors duration-500 group-hover:border-primary/50">
                {formatDate(post.publishedAt)}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs text-muted">
              <Clock className="size-3 transition-transform duration-700 group-hover:rotate-[360deg]" aria-hidden="true" />
              {post.readingTimeMinutes} min read
            </span>
          </div>
        </div>

        {post.excerpt && (
          <p className="mt-3 line-clamp-3 text-sm text-muted transition-colors duration-500 group-hover:text-foreground">
            <Highlight text={post.excerpt} terms={highlight} />
          </p>
        )}

        {/* Author + button */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="flex min-w-0 items-center gap-2">
            {post.authors.length > 0 && (
              <>
                <div className="flex shrink-0 -space-x-2 transition-all duration-500 group-hover:-space-x-1">
                  {post.authors.slice(0, 3).map((author) => (
                    <span key={author.slug} className="inline-flex rounded-full ring-2 ring-canvas">
                      <Avatar author={author} />
                    </span>
                  ))}
                </div>
                <p className="truncate text-sm font-semibold" title={authorNames}>
                  {authorNames}
                </p>
              </>
            )}
          </div>

          <Link
            href={`/${post.slug}`}
            aria-label={`Read ${post.title}`}
            className="ml-auto flex shrink-0 items-center gap-2 rounded-full bg-primary py-1.5 pr-1.5 pl-4 text-sm font-semibold text-primary-foreground transition-all duration-500 group-hover:shadow-lg group-hover:shadow-primary/40"
          >
            Read more
            <span className={`grid size-8 place-items-center rounded-full bg-canvas text-foreground transition-transform duration-500 ${ease} group-hover:rotate-45`}>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}