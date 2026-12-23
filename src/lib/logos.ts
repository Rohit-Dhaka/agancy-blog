import { API_URL } from "./config";

type LogoImage = { url: string; alt?: string };
export type ActiveLogos = Record<"light" | "dark" | "iconLight" | "iconDark", LogoImage | null>;

export async function getActiveLogos(): Promise<ActiveLogos | null> {
  try {
    const res = await fetch(`${API_URL}/logos/active`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()).data ?? null;
  } catch {
    return null;
  }
}
