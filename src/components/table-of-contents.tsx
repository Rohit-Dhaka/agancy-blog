"use client";

import { ChevronDown, List } from "lucide-react";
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

  const progress = activeIndex < 0 ? 0 : Math.round(((activeIndex + 1) / headings.length) * 100);

  return (
    <nav aria-label="Table of contents" className={`rounded-2xl border border-default bg-canvas p-4 ${className}`}>
      {/* Header */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-xl bg-primary/10 text-primary">
            <List className="size-[18px]" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-heading text-sm leading-tight font-bold">Table of contents</span>
            <span className="block text-xs text-muted tabular-nums">
              {activeIndex < 0 ? 0 : activeIndex + 1} / {headings.length} sections
            </span>
          </span>
        </span>
        <ChevronDown className={`size-5 shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {/* Reading progress */}
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-primary/10" aria-hidden="true">
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* List */}
      <div className={`grid transition-all duration-300 ${open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <ol ref={listRef} className="relative max-h-64 space-y-0.5 overflow-y-auto text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {headings.map((heading, index) => {
              const isActive = active === heading.id;
              const isPassed = activeIndex >= 0 && index < activeIndex;

              return (
                <li key={heading.id} data-id={heading.id} className={heading.depth === 1 ? "ml-5" : ""}>
                  <a
                    href={`#${heading.id}`}
                    onClick={(event) => goTo(event, heading.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`group flex items-start gap-2.5 rounded-xl border-l-2 px-2.5 py-1.5 transition-all duration-200 ${
                      isActive
                        ? "border-primary bg-primary/10 font-semibold text-primary"
                        : "border-transparent hover:border-primary/40 hover:bg-primary/5 hover:text-foreground " +
                          (isPassed ? "text-foreground/70" : "text-muted")
                    } ${heading.depth === 1 ? "text-[0.8125rem]" : ""}`}
                  >
                    <span
                      className={`mt-px shrink-0 rounded-md px-1.5 text-xs leading-5 tabular-nums ${
                        isActive ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                      }`}
                    >
                      {heading.number}
                    </span>
                    <span className="leading-snug">{heading.text}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </nav>
  );
}
