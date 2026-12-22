import { ArrowUpRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Author, PostCard } from "@/lib/api";
import { BookmarkButton } from "./bookmark-button";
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

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-default bg-canvas p-2.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Image (card ke andar inset, rounded) */}
      <div className="relative overflow-hidden rounded-2xl">
        <Link href={`/${post.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] bg-surface">
          {cover ? (
            <Image
              src={cloudUrl(cover.url, "c_fill,w_800,h_600,f_auto,q_auto")}
              alt=""
              fill
              unoptimized
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center bg-primary/15 font-heading text-5xl font-bold text-primary">
              {post.title.charAt(0).toUpperCase()}
            </div>
          )}
          {/* top shade taaki pills saaf dikhen */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />
        </Link>

        {/* top-left: category pill */}
        {post.category && (
          <Link
            href={`/?category=${post.category.slug}`}
            className="absolute left-3 top-3 z-10 max-w-[65%] truncate rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-900 shadow-md transition hover:bg-white/90"
          >
            {post.category.name}
          </Link>
        )}
        <BookmarkButton slug={post.slug} title={post.title} className="absolute top-3 right-3 z-10" />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col px-3 pb-2 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 font-heading text-xl leading-snug font-bold">
            <Link href={`/${post.slug}`} className="hover:text-primary">
              <Highlight text={post.title} terms={highlight} />
            </Link>
          </h3>
          {/* right: date, uske neeche reading time */}
          <div className="mt-0.5 flex shrink-0 flex-col items-end gap-1.5">
            {post.publishedAt && (
              <span className="rounded-full border border-default px-3 py-1 text-xs text-muted">
                {formatDate(post.publishedAt)}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs text-muted">
              <Clock className="size-3" aria-hidden="true" />
              {post.readingTimeMinutes} min read
            </span>
          </div>
        </div>

        {post.excerpt && (
          <p className="mt-3 line-clamp-3 text-sm text-muted">
            <Highlight text={post.excerpt} terms={highlight} />
          </p>
        )}

        {/* Bottom: author + Read more button */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                 <div className="flex min-w-0 items-center gap-2">
            {post.authors.length > 0 ? (
              <>
                {/* Up to 3 photos, overlapping */}
                <div className="flex shrink-0 -space-x-2">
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
            ) : (
              <p className="text-sm font-semibold">{post.readingTimeMinutes} min read</p>
            )}
          </div>

          <Link
            href={`/${post.slug}`}
            aria-label={`Read ${post.title}`}
            className="group/btn flex shrink-0 items-center gap-2 rounded-full bg-primary py-1.5 pl-4 pr-1.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Read more
            <span className="grid size-8 place-items-center rounded-full bg-canvas text-foreground transition-transform duration-300 group-hover/btn:rotate-45">
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}