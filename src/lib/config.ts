function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`${name} is missing. Check .env.local`);
  return value.replace(/\/+$/, "");
}

export const SITE_URL = required("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL);
export const WEBSITE_URL = required("NEXT_PUBLIC_WEBSITE_URL", process.env.NEXT_PUBLIC_WEBSITE_URL);
// export const API_URL = required("API_URL", process.env.API_URL);
export const API_URL = required("NEXT_PUBLIC_API_URL", process.env.NEXT_PUBLIC_API_URL);
export const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET ?? "";

// Change these to the real agency name and text
export const SITE_NAME = "Agency Blog";
export const SITE_DESCRIPTION = "Guides, ideas and lessons on web development, design and building digital products.";

// Used by the navbar copied from the main website
export const config = { apiUrl: API_URL, blogUrl: "/", websiteUrl: WEBSITE_URL };
