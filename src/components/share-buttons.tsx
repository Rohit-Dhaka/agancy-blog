"use client";

import { Check, Link2, Mail, Share2 } from "lucide-react";
import { useState } from "react";

const button =
  "inline-flex min-h-10 items-center gap-2 rounded-full border border-default px-4 text-sm font-medium hover:border-primary hover:text-primary";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  const networks = [
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { name: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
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
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={share} className={button}>
        <Share2 className="size-4" aria-hidden="true" />
        Share
      </button>
      <button type="button" onClick={copy} className={button}>
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </button>
      {networks.map((network) => (
        <a
          key={network.name}
          href={network.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${network.name}`}
          className={button}
        >
          {network.name}
        </a>
      ))}
      <a href={`mailto:?subject=${t}&body=${u}`} aria-label="Share by email" className={button}>
        <Mail className="size-4" aria-hidden="true" />
        Email
      </a>
    </div>
  );
}