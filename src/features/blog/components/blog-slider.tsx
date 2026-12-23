"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { A11y, Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import type { PostCard } from "@/lib/api";
import { cloudUrl, formatDate } from "@/lib/format";
import { BlogCard } from "@/features/blog/components/blog-card";

function HeroSlide({ post, first }: { post: PostCard; first: boolean }) {
  const cover = post.coverImage;

  return (
    <div className="grid items-center gap-6 pb-2 md:grid-cols-2 md:gap-10">
      <Link href={`/${post.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-surface">
        {cover ? (
          <Image
            src={cloudUrl(cover.url, "c_fill,w_1000,h_625,f_auto,q_auto")}
            alt=""
            fill
            unoptimized
            priority={first}
            loading={first ? "eager" : undefined}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center bg-primary/10 font-heading text-6xl font-bold text-primary">
            {post.title.charAt(0).toUpperCase()}
          </div>
        )}
      </Link>

      <div>
        {post.category && (
          <Link
            // href={`/category/${post.category.slug}`}
            href={`/?category=${post.category.slug}`}
            className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
          >
            {post.category.name}
          </Link>
        )}
        <h2 className="mt-3 font-heading text-2xl leading-tight font-bold md:text-4xl">
          <Link href={`/${post.slug}`} className="hover:text-primary">
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 text-sm text-muted">
          {post.authors.length > 0 && <>By {post.authors.map((author) => author.name).join(", ")} on </>}
          {formatDate(post.publishedAt)} · {post.readingTimeMinutes} min read
        </p>
        {post.excerpt && <p className="mt-3 line-clamp-3 text-muted">{post.excerpt}</p>}
        <Link
          href={`/${post.slug}`}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Read more
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

interface BlogSliderProps {
  posts: PostCard[];
  // hero = one big slide (home page), related = cards (end of a post)
  variant: "hero" | "related";
}

export function BlogSlider({ posts, variant }: BlogSliderProps) {
  if (posts.length === 0) return null;

  if (variant === "hero") {
    return (
      <Swiper
        modules={[A11y, Autoplay]}
        // infinite loop (kam se kam 2 posts chahiye)
        loop={posts.length > 1}
        // har 3 second mein automatic slide
        autoplay={{ delay: 3000, pauseOnMouseEnter: true, disableOnInteraction: false }}
        speed={600}
        spaceBetween={24}
      >
        {posts.map((post, index) => (
          <SwiperSlide key={post.slug}>
            <HeroSlide post={post} first={index === 0} />
          </SwiperSlide>
        ))}
      </Swiper>
    );
  }

  // 3 cards ek saath dikhte hain, isliye infinite loop tabhi chalta hai jab 3 se zyada posts hon
  const canLoop = posts.length > 3;

  return (
    <Swiper
      modules={[A11y, Autoplay]}
      loop={canLoop}
      autoplay={canLoop ? { delay: 3000, pauseOnMouseEnter: true, disableOnInteraction: false } : false}
      speed={600}
      spaceBetween={20}
      slidesPerView={1.1}
      breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
    >
      {posts.map((post) => (
        <SwiperSlide key={post.slug} style={{ height: "auto" }}>
          <BlogCard post={post} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}