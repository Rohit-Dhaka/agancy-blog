export interface GlossaryEntry {
  term: string;
  meaning: string;
}

// Add your own words here. Matching ignores upper or lower case and works on whole words only.
// An empty list simply turns the feature off.
export const GLOSSARY: GlossaryEntry[] = [
  { term: "API", meaning: "A way for two programs to talk to each other and share data." },
  { term: "SEO", meaning: "Search engine optimization: making a website easier to find on Google." },
  { term: "CDN", meaning: "A network of servers around the world that delivers your site faster to visitors." },
  { term: "SSR", meaning: "Server-side rendering: the page is built on the server before it is sent to the browser." },
  { term: "CMS", meaning: "Content management system: a tool to edit website content without writing code." },
  { term: "Responsive design", meaning: "A layout that adjusts itself to phones, tablets and computers." },
  { term: "Core Web Vitals", meaning: "Google's measures of how fast and stable a page feels to a visitor." },
];

export interface GlossaryMatcher {
  pattern: RegExp;
  // lower case word -> meaning
  meanings: Map<string, string>;
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function buildGlossaryMatcher(entries: GlossaryEntry[] = GLOSSARY): GlossaryMatcher | null {
  const clean = entries.filter((entry) => entry.term.trim() && entry.meaning.trim());
  if (clean.length === 0) return null;

  const meanings = new Map(clean.map((entry) => [entry.term.trim().toLowerCase(), entry.meaning.trim()]));
  // Longer words first, so "Responsive design" wins over a shorter word inside it
  const words = [...meanings.keys()].sort((a, b) => b.length - a.length).map(escapeRegex);

  return { pattern: new RegExp(`(?<![\\w-])(?:${words.join("|")})(?![\\w-])`, "gi"), meanings };
}