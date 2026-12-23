"use client";

import { ChevronUp, List, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "@/features/blog/components/blog-card";
import { useActiveHeading } from "@/features/reader/components/table-of-contents";
import { ReadingSettings } from "@/features/reader/components/reading-settings";
import type { Author } from "@/lib/api";
import type { Heading } from "@/lib/content";

const PILL_W = 56;
const PILL_H = 88;
const EDGE = 8;
const RADIUS = 22;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const STORAGE_KEY = "floating-pill-position-v2";
// How far (in px) the sheet must be pulled down before it closes
const CLOSE_DISTANCE = 80;

type Point = { x: number; y: number };

interface FloatingAuthorProps {
  // The first author. Without one, a list icon is shown instead of a photo.
  author?: Author;
  headings: Heading[];
  // id of the element that holds the article text
  targetId?: string;
}

export function FloatingAuthor({ author, headings, targetId = "post-content" }: FloatingAuthorProps) {
  const [pos, setPos] = useState<Point | null>(null);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Swipe-down to close the sheet
  const sheetStart = useRef(0);
  const [sheetY, setSheetY] = useState(0);
  const [sheetDragging, setSheetDragging] = useState(false);

  const posRef = useRef<Point | null>(null);
  const drag = useRef({ startX: 0, startY: 0, originX: 0, originY: 0 });
  const activeId = useActiveHeading(headings.map((heading) => heading.id));

  const clamp = useCallback(
    (point: Point): Point => ({
      x: Math.min(window.innerWidth - PILL_W - EDGE, Math.max(EDGE, point.x)),
      y: Math.min(window.innerHeight - PILL_H - EDGE, Math.max(EDGE, point.y)),
    }),
    [],
  );

  const place = useCallback((point: Point) => {
    posRef.current = point;
    setPos(point);
  }, []);

  // Start where the person left it last time (this browser tab), otherwise bottom right
  useEffect(() => {
    let saved: Point | null = null;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw) as Point;
    } catch {
      // Storage is blocked or the value is broken: use the default place
    }
    place(clamp(saved ?? { x: window.innerWidth - PILL_W - EDGE, y: window.innerHeight - 170 }));
  }, [clamp, place]);

  // Keep the pill on the screen when the window changes (for example a phone turned sideways)
  useEffect(() => {
    const onResize = () => {
      if (posRef.current) place(clamp(posRef.current));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clamp, place]);

  // Reading progress of the article
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const element = document.getElementById(targetId);
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const passed = window.innerHeight * 0.8 - rect.top;
      setProgress(Math.min(1, Math.max(0, passed / rect.height)));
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
  }, [targetId]);

  // While the sheet is open: no page scroll, and Escape closes it
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!pos) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { startX: event.clientX, startY: event.clientY, originX: pos.x, originY: pos.y };
    setDragging(true);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    place(
      clamp({
        x: drag.current.originX + (event.clientX - drag.current.startX),
        y: drag.current.originY + (event.clientY - drag.current.startY),
      }),
    );
  }

  // It stays exactly where it was dropped
  function onPointerUp() {
    setDragging(false);
    try {
      if (posRef.current) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(posRef.current));
    } catch {
      // Not saved: the pill starts at the default place next time
    }
  }

  function onSheetDown(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    sheetStart.current = event.clientY;
    setSheetDragging(true);
  }

  function onSheetMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!sheetDragging) return;
    // Only downward movement counts
    setSheetY(Math.max(0, event.clientY - sheetStart.current));
  }

  function onSheetUp() {
    setSheetDragging(false);
    if (sheetY > CLOSE_DISTANCE) setOpen(false);
    setSheetY(0);
  }

  function jumpTo(id: string) {
    const element = document.getElementById(id);
    setOpen(false);
    if (!element) return;
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 100, behavior: "smooth" });
    window.history.replaceState(null, "", `#${id}`);
  }

  if (!pos) return null;

  return (
    <div className="lg:hidden">
      {/* Bottom sheet with the table of contents */}
      <div aria-hidden={!open} inert={!open} className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close contents"
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-foreground/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-label="Table of contents"
          style={{ transform: `translateY(${sheetY}px)`, transition: sheetDragging ? "none" : undefined }}
          className={`absolute inset-x-0 bottom-0 flex max-h-[70vh] flex-col rounded-t-3xl bg-canvas shadow-2xl transition-transform duration-300 ease-out ${
            open ? "translate-y-0" : "translate-y-full"
          }`}
        >
          {/* Drag area: swipe down here to close */}
          <div
            onPointerDown={onSheetDown}
            onPointerMove={onSheetMove}
            onPointerUp={onSheetUp}
            onPointerCancel={onSheetUp}
            style={{ touchAction: "none" }}
            className="shrink-0 cursor-grab select-none active:cursor-grabbing"
          >
            <div aria-hidden="true" className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-default" />
            <div className="flex items-center justify-between px-4 pb-1 pt-1">
              <h2 className="font-heading text-base font-bold">Contents</h2>
              <button
                type="button"
                aria-label="Close"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => setOpen(false)}
                className="grid size-8 place-items-center rounded-full hover:bg-surface"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto pb-4">
            {/* Theme and text size: always visible, one row */}
                     <div className="mx-4 mb-3 border-b border-default pb-4 pt-1">
              <ReadingSettings inline />
            </div>

            <ol className="px-2">
              {headings.map((heading) => {
                const isActive = heading.id === activeId;
                return (
                  <li key={heading.id} className={heading.depth === 1 ? "ml-4" : ""}>
                    <button
                      type="button"
                      onClick={() => jumpTo(heading.id)}
                      aria-current={isActive ? "location" : undefined}
                      className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-sm ${
                        isActive ? "bg-primary/10 font-semibold text-primary" : "text-muted hover:bg-surface"
                      }`}
                    >
                      <span
                        className={`mt-px shrink-0 rounded-md px-1.5 text-xs leading-5 tabular-nums ${
                          isActive ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                        }`}
                      >
                        {heading.number}
                      </span>
                      <span className="leading-snug">{heading.text}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>

      {/* The pill: arrow on top, small photo with a progress ring below */}
      <div
        aria-label="Reading progress"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ left: pos.x, top: pos.y, width: PILL_W, touchAction: "none" }}
        className="fixed z-50 flex cursor-grab flex-col items-center rounded-full bg-foreground p-1 text-canvas shadow-xl select-none active:cursor-grabbing"
      >
        {headings.length > 0 && (
          <button
            type="button"
            aria-label="Show table of contents"
            aria-haspopup="dialog"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => setOpen(true)}
            className="grid place-items-center rounded-full text-primary-foreground"
          >
            <ChevronUp className="size-10" aria-hidden="true" />
          </button>
        )}

        <div className="relative grid size-12 shrink-0 place-items-center">
          <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="24" cy="24" r={RADIUS} fill="none" strokeWidth="3" className="stroke-canvas/20" />
            <circle
              cx="24"
              cy="24"
              r={RADIUS}
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-primary"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            />
          </svg>
          <div className="pointer-events-none">
            {author ? (
              <Avatar author={author} size={36} />
            ) : (
              <span className="grid size-9 place-items-center rounded-full bg-canvas/15">
                <List className="size-4" aria-hidden="true" />
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}