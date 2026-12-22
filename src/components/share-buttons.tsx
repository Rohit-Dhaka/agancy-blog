"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState } from "react";
import { Facebook, LinkedinIcon, WhatsApp, X } from "@/assets/icons/icons";

const item =
  "flex flex-col items-center gap-1.5 whitespace-nowrap rounded-lg text-[11px] font-medium text-muted transition-all duration-300 hover:-translate-y-0.5 hover:text-foreground";

// Fixed-height box so every label sits on the same line
const iconBox = "grid size-5 place-items-center";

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
    <div className="flex w-full items-start justify-between gap-1">
        <button type="button" onClick={share} className={item}>
          <span className={iconBox}>
            <Share2 className="size-5" aria-hidden="true" />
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
            {/* X ka icon black hai, isliye dark mode mein white karte hain */}
            <span
              aria-hidden="true"
              className={`${iconBox} [&>svg]:size-5 ${name === "X" ? "[html[data-theme=dark]_&]:invert" : ""}`}
            >
              <Icon />
            </span>
            {name}
          </a>
        ))}

        <button type="button" onClick={copy} className={item}>
          <span className={iconBox}>
            {copied ? <Check className="size-5" aria-hidden="true" /> : <Link2 className="size-5" aria-hidden="true" />}
          </span>
          <span aria-live="polite">{copied ? "Copied" : "Copy Link"}</span>
        </button>
    </div>
  );
}