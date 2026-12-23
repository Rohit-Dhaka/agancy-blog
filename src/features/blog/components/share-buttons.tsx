"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState } from "react";
import { Facebook, LinkedinIcon, WhatsApp, X } from "@/assets/icons/icons";

// One column: icon on top, label below
const item =
  "group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl text-xs font-medium leading-none text-muted transition-colors hover:text-primary";

// Same height for every icon, always centered. No border and no background.
const circle =
  "flex h-14 w-full items-center justify-center transition-transform duration-300 group-hover:-translate-y-0.5 group-active:scale-95";

// Brand icons: every svg is forced to the same box, so none sits higher or lower
const brandBox =
  "flex size-8 items-center justify-center [&>svg]:block [&>svg]:h-8 [&>svg]:w-8 [&>svg]:shrink-0";

// Share and copy icons (lucide) look larger than brand icons at the same size, so they are a bit smaller
const lucideBox = "flex size-8 items-center justify-center [&>svg]:block [&>svg]:shrink-0";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  const networks = [
    { name: "Facebook", Icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "LinkedIn", Icon: LinkedinIcon, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "X", Icon: X, href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { name: "WhatsApp", Icon: WhatsApp, href: `https://wa.me/?text=${t}%20${u}` },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  // Phones open their own share sheet. Other devices copy the link.
  async function share() {
    if (typeof navigator.share !== "function") {
      await copy();
      return;
    }
    try {
      await navigator.share({ title, url });
    } catch {
      // The person closed the share sheet. Nothing to do.
    }
  }

  return (
    <div className="grid w-full grid-cols-4 gap-y-3">
      <button type="button" onClick={share} aria-label="Share this article" className={item}>
        <span className={circle}>
          <span className={lucideBox}>
            <Share2 className="size-7" aria-hidden="true" />
          </span>
        </span>
        Share
      </button>

      {networks.map(({ name, Icon, href }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${name}`}
          className={item}
        >
          <span className={circle}>
            {/* The X icon is black, so it is turned white in dark mode */}
            <span
              aria-hidden="true"
              className={`${brandBox} ${name === "X" ? "[html[data-theme=dark]_&]:invert" : ""}`}
            >
              <Icon />
            </span>
          </span>
          {name}
        </a>
      ))}

      <button type="button" onClick={copy} className={`${item} ${copied ? "text-success hover:text-success" : ""}`}>
        <span className={circle}>
          <span className={lucideBox}>
            {copied ? <Check className="size-7" aria-hidden="true" /> : <Link2 className="size-7" aria-hidden="true" />}
          </span>
        </span>
        <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
      </button>
    </div>
  );
}