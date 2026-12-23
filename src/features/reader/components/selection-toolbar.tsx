"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const MIN_CHARS = 8;
const MAX_CHARS = 1000;
// Half of the toolbar width, so it never goes out of the screen
const HALF_WIDTH = 150;

interface SelectionToolbarProps {
  // id of the element that holds the article text
  targetId: string;
  title: string;
  url: string;
}

interface Pick {
  text: string;
  x: number;
  y: number;
}

const button =
  "inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap hover:bg-canvas/15";

export function SelectionToolbar({ targetId, title, url }: SelectionToolbarProps) {
  const [pick, setPick] = useState<Pick | null>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [showLinks, setShowLinks] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    let wait = 0;
    let frame = 0;

    const hide = () => {
      setPick(null);
      setShowLinks(false);
      setStatus("idle");
    };

    const read = () => {
      const selection = window.getSelection();
      const container = document.getElementById(targetId);

      if (!selection || !container || selection.isCollapsed || selection.rangeCount === 0) {
        hide();
        return;
      }

      const range = selection.getRangeAt(0);
      const text = selection.toString().replace(/\s+/g, " ").trim();
      if (text.length < MIN_CHARS || text.length > MAX_CHARS || !container.contains(range.commonAncestorContainer)) {
        hide();
        return;
      }

      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        hide();
        return;
      }

      // On phones the browser shows its own menu above the text, so ours goes below it
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const below = touch || rect.top < 72;
      const center = rect.left + rect.width / 2;

      setPick({
        text,
        x: Math.min(window.innerWidth - HALF_WIDTH, Math.max(HALF_WIDTH, center)),
        y: below ? rect.bottom + (touch ? 28 : 14) : rect.top - 52,
      });
    };

    // While the handles are dragged the selection changes many times, so the toolbar waits a moment
    const onSelectionChange = () => {
      window.clearTimeout(wait);
      wait = window.setTimeout(read, 120);
    };

    const onMove = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(read);
    };

    document.addEventListener("selectionchange", onSelectionChange);
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      document.removeEventListener("selectionchange", onSelectionChange);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
      window.clearTimeout(wait);
      window.cancelAnimationFrame(frame);
    };
  }, [targetId]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!pick) return null;

  const quote = `\u201C${pick.text}\u201D \u2014 ${title}\n${url}`;
  const short = pick.text.length > 200 ? `${pick.text.slice(0, 200)}\u2026` : pick.text;

  async function copyQuote() {
    try {
      await navigator.clipboard.writeText(quote);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 1800);
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: `\u201C${short}\u201D`, url });
      } catch {
        // The person closed the share sheet. Nothing to do.
      }
      return;
    }
    // No share sheet on this device: show the WhatsApp and X links
    setShowLinks((value) => !value);
  }

  return (
    <div
      role="toolbar"
      aria-label="Selected text actions"
      // Pressing a button must not clear the selection
      onMouseDown={(event) => event.preventDefault()}
      style={{ left: pick.x, top: pick.y }}
      className="fixed z-[55] flex -translate-x-1/2 items-center gap-1 rounded-full bg-foreground p-1 text-canvas shadow-xl select-none"
    >
      <button type="button" onClick={copyQuote} className={button}>
        {status === "copied" ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {status === "copied" ? "Copied" : status === "failed" ? "Could not copy" : "Copy quote"}
      </button>

      <button type="button" onClick={share} aria-expanded={showLinks} className={button}>
        <Share2 className="size-4" aria-hidden="true" />
        Share
      </button>

      {showLinks && (
        <>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(quote)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={button}
          >
            WhatsApp
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`\u201C${short}\u201D`)}&url=${encodeURIComponent(url)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={button}
          >
            X
          </a>
        </>
      )}
    </div>
  );
}