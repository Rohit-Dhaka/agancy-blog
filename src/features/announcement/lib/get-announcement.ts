export type Announcement = {
  text: string;
  isActive?: boolean;
  linkUrl?: string | null;
  linkLabel?: string | null;
  backgroundColor: string;
  textColor: string;
  dismissible: boolean;
  version: string | number;
};

export async function getAnnouncement(): Promise<Announcement | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public/announcement`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()).data ?? null;
  } catch {
    return null;
  }
}