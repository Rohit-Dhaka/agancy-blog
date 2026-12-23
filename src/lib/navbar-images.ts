/**
 * Navbar cards ke liye image helper.
 * Abhi picsum.photos ki live placeholder images use ho rahi hain (har key ki alag image).
 * Apni images lagane ke liye navbar-data mein card ke andar `image: "/nav/web.jpg"` add kar do,
 * wo automatically override ho jayegi.
 */
export function navImage(key: string, override?: string) {
  return override ?? `https://picsum.photos/seed/${encodeURIComponent(key)}/640/800`;
}