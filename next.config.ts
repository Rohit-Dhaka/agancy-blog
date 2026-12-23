import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // keep your existing settings here
  async redirects() {
    const site = process.env.NEXT_PUBLIC_WEBSITE_URL?.replace(/\/+$/, "");
    return ["/about", "/services/:path*", "/solutions", "/portfolio", "/contact", "/contact-us", "/faq"].map(
      (source) => ({ source, destination: `${site}${source}`, permanent: false })
    );
  },
};