import { API_URL } from "./config";
import type { DocNode } from "./content";

export interface ImageInfo {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

export interface Named {
  name: string;
  slug: string;
}

export interface Author extends Named {
  role?: string;
  photo?: ImageInfo;
}

export interface PostCard {
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: ImageInfo;
  publishedAt?: string;
  updatedAt: string;
  readingTimeMinutes: number;
  category: Named | null;
  tags: Named[];
  authors: Author[];
}

export interface Post extends PostCard {
  content: DocNode;
  views: number;
  summary?: string;
  wordCount: number;
  seo: { metaTitle?: string; metaDescription?: string; ogImage?: ImageInfo };
}

export interface Term extends Named {
  description?: string;
  postCount: number;
}

export type PostResult = { redirectTo: string } | { post: Post; related: PostCard[] };

export interface PostsQuery {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
  author?: string;
  search?: string;
}

class ApiRequestError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

async function request<T>(path: string): Promise<{ data: T; total?: number }> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json" },
    // Pages stay fresh for an hour. The backend webhook refreshes them sooner.
    next: { revalidate: 3600 },
  });

  if (!response.ok) throw new ApiRequestError(response.status, `API request failed (${response.status}): ${path}`);

  const json = (await response.json()) as { data: T; meta?: { total: number } };
  return { data: json.data, total: json.meta?.total };
}

export async function getPosts(query: PostsQuery = {}): Promise<{ items: PostCard[]; total: number }> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }

  const { data, total } = await request<PostCard[]>(`/public/blog/posts?${params.toString()}`);
  return { items: data, total: total ?? data.length };
}

// Every published post (newest first, up to 500). The home page filters and searches them in the browser.
export async function getAllPosts(max = 500): Promise<PostCard[]> {
  const size = 50;
  const first = await getPosts({ page: 1, limit: size });
  const items = [...first.items];

  const pages = Math.min(Math.ceil(first.total / size), Math.ceil(max / size));
  if (pages > 1) {
    const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, index) => getPosts({ page: index + 2, limit: size })));
    for (const result of rest) items.push(...result.items);
  }
  return items;
}

export async function getCategories(): Promise<Term[]> {
  return (await request<Term[]>("/public/blog/categories")).data;
}

// null = the post does not exist (or the address is not a valid slug)
export async function getPost(slug: string): Promise<PostResult | null> {
  try {
    return (await request<PostResult>(`/public/blog/posts/${encodeURIComponent(slug)}`)).data;
  } catch (error) {
    if (error instanceof ApiRequestError && [400, 404, 422].includes(error.status)) return null;
    throw error;
  }
}

export async function getSlugs() {
  return (
    await request<{
      posts: { slug: string; updatedAt: string; publishedAt?: string }[];
      categories: string[];
      tags: string[];
      authors: string[];
    }>("/public/blog/slugs")
  ).data;
}