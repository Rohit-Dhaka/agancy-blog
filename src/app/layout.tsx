import type { Metadata } from "next";
import { DM_Sans, Quicksand } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/config";
import "./globals.css";
import AnnouncementBar from "@/features/announcement/components/announcement-bar";

const body = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const heading = Quicksand({ subsets: ["latin"], variable: "--font-quicksand", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} - Latest articles`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

// Runs before the page is painted, so the saved theme, text size and width show without a flash.
// The storage key is the same one that reading-settings.tsx uses.
const READING_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("reading-settings")||"{}"),d=document.documentElement;if(s.theme==="dark")d.dataset.theme="dark";if(s.size>=1&&s.size<=5)d.dataset.size=String(Math.round(s.size));if(s.width==="narrow"||s.width==="wide"||s.width==="comfortable")d.dataset.width=s.width}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: READING_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-canvas font-body text-foreground antialiased">
        <AnnouncementBar />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}