import { Menu } from "lucide-react";
import Link from "next/link";
import { SITE_NAME, WEBSITE_URL } from "@/lib/config";
import { ReadingSettings } from "./reading-settings";
import { SavedLink } from "./saved-link";

const links = [
  { label: "Home", href: WEBSITE_URL },
  { label: "Services", href: `${WEBSITE_URL}/services` },
  { label: "Portfolio", href: `${WEBSITE_URL}/portfolio` },
];

const linkClass = "text-sm font-medium text-muted hover:text-foreground";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-default bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="font-heading text-xl font-bold">
          {SITE_NAME}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <a key={link.label} href={link.href} className={linkClass}>
              {link.label}
            </a>
          ))}
          <Link href="/" aria-current="page" className="text-sm font-semibold text-primary">
            Blog
          </Link>
          <a
            href={`${WEBSITE_URL}/contact`}
            className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Contact us
          </a>
        </nav>

        <div className="flex items-center gap-1">
          <SavedLink />
          <ReadingSettings />

          {/* Mobile menu without JavaScript */}
          <details className="relative md:hidden">
            <summary
              aria-label="Menu"
              className="flex cursor-pointer list-none items-center rounded-lg p-2 hover:bg-surface [&::-webkit-details-marker]:hidden"
            >
              <Menu className="size-6" aria-hidden="true" />
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute right-0 mt-2 flex w-56 flex-col gap-1 rounded-xl border border-default bg-canvas p-2 shadow-lg"
            >
              {links.map((link) => (
                <a key={link.label} href={link.href} className="rounded-lg px-3 py-2 text-sm hover:bg-surface">
                  {link.label}
                </a>
              ))}
              <Link href="/" className="rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-surface">
                Blog
              </Link>
              <a href={`${WEBSITE_URL}/contact`} className="rounded-lg px-3 py-2 text-sm hover:bg-surface">
                Contact us
              </a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}