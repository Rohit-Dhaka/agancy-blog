"use client";

import { ArrowUp, ChevronDown, List } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Heading } from "@/lib/content";

// The heading that is at the top of the screen right now (also used by the reading progress pill)
export function useActiveHeading(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    const list = key ? key.split("|") : [];
    let frame = 0;

    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const id of list) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 140) current = id;
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [key]);

  return active;
}

interface TableOfContentsProps {
  headings: Heading[];
  // Parent layout mein sticky chahiye to yahan class do, jaise "lg:sticky lg:top-24"
  className?: string;
}

export function TableOfContents({ headings, className = "" }: TableOfContentsProps) {
  const active = useActiveHeading(headings.map((heading) => heading.id));
  const [open, setOpen] = useState(true);
  const listRef = useRef<HTMLOListElement>(null);

  const activeIndex = headings.findIndex((heading) => heading.id === active);

  // Active item list ke andar hamesha dikhta rahe (page ko scroll kiye bina)
  useEffect(() => {
    const list = listRef.current;
    if (!list || !active) return;
    const item = list.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!item) return;
    const top = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
    list.scrollTo({ top, behavior: "smooth" });
  }, [active]);

  if (headings.length === 0) return null;

  // Smooth scroll with offset (sticky header ke neeche na chhupe)
  const goTo = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    event.preventDefault();
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
    window.history.replaceState(null, "", `#${id}`);
  };

  const backToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  const lastIndex = headings.length - 1;
  const current = Math.max(activeIndex + 1, 0);

  return (
    <nav aria-label="Table of contents" className={`rounded-2xl border border-default bg-canvas p-4 ${className}`}>
      {/* Header */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 text-left"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <List className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 font-heading text-sm leading-tight font-bold">On this page</span>
        <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-medium tabular-nums text-muted">
          {current} / {headings.length}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {/* List */}
      <div className={`grid transition-all duration-300 ${open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <ol
            ref={listRef}
            className="relative m-0! max-h-72 list-none! overflow-y-auto p-0! py-2 text-sm [mask-image:linear-gradient(to_bottom,transparent,black_12px,black_calc(100%-12px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {headings.map((heading, index) => {
              const isActive = index === activeIndex;
              const isPassed = index < activeIndex;
              const isSub = heading.depth === 1;

              return (
                <li key={heading.id} data-id={heading.id} className="relative">
                  {/* Line to the next dot: filled once that part is read */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-[4.5px] w-px transition-colors duration-300 ${
                      isPassed ? "bg-primary" : "bg-default"
                    }`}
                    style={{
                      top: index === 0 ? "1rem" : 0,
                      bottom: index === lastIndex ? "calc(100% - 1rem)" : 0,
                    }}
                  />

                  {/* Dot: filled = read, ring = reading now, empty = coming up */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-4 grid -translate-y-1/2 place-items-center rounded-full transition-all duration-300 ${
                      isSub ? "size-2" : "size-2.5"
                    } ${isSub ? "ml-px" : ""} ${
                      isActive
                        ? "bg-primary ring-4 ring-primary/20"
                        : isPassed
                          ? "bg-primary"
                          : "border border-default bg-canvas"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute size-full rounded-full bg-primary/40 motion-safe:animate-ping" />
                    )}
                  </span>

                  <a
                    href={`#${heading.id}`}
                    onClick={(event) => goTo(event, heading.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`block rounded-md py-1.5 pr-1 leading-snug no-underline! transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-primary ${
                      isSub ? "pl-9 text-[0.8125rem]" : "pl-6"
                    } ${
                      isActive
                        ? "font-semibold text-primary!"
                        : isPassed
                          ? "text-foreground! hover:text-primary!"
                          : "text-muted! hover:text-foreground!"
                    }`}
                  >
                    {/* "1. 1. Title" jaisa double number ho to ek hi dikhao */}
                    {heading.text.replace(/^(\d+[.)]\s*)\1+/, "$1")}
                  </a>
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            onClick={backToTop}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-muted transition hover:bg-surface hover:text-primary"
          >
            <ArrowUp className="size-3.5" aria-hidden="true" />
            Back to top
          </button>
        </div>
      </div>
    </nav>
  );
}