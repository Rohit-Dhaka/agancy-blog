import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { REVALIDATE_SECRET } from "@/lib/config";

function sameSecret(received: string): boolean {
  const a = Buffer.from(received);
  const b = Buffer.from(REVALIDATE_SECRET);
  return a.length === b.length && timingSafeEqual(a, b);
}

// The backend calls this when a post, category, tag or author is published or changed
export async function POST(request: Request) {
  if (!REVALIDATE_SECRET) {
    return Response.json({ success: false, message: "Revalidate secret is not configured" }, { status: 500 });
  }
  if (!sameSecret(request.headers.get("x-revalidate-secret") ?? "")) {
    return Response.json({ success: false, message: "Invalid secret" }, { status: 401 });
  }

  // Every page of the blog is refreshed. It is cheap for a blog of this size.
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");

  return Response.json({ success: true, revalidated: true, at: new Date().toISOString() });
}