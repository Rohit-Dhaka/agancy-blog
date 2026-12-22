export interface DocMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface DocNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: DocMark[];
  content?: DocNode[];
}

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
  // "1", "1.1", "1.2", "2" ...
  number: string;
  // 0 = main heading (h2), 1 = sub heading (h3)
  depth: 0 | 1;
}

export function textOf(node: DocNode): string {
  if (typeof node.text === "string") return node.text;
  return (node.content ?? []).map(textOf).join("");
}

function slugifyHeading(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// Gives every h2/h3 a unique id and a number. The content and the table of contents use the same ids.
export function indexHeadings(doc: DocNode): { headings: Heading[]; ids: Map<DocNode, string> } {
  const raw: { id: string; text: string; level: 2 | 3 }[] = [];
  const ids = new Map<DocNode, string>();
  const used = new Set<string>();

  const visit = (node: DocNode) => {
    if (node.type === "heading") {
      const level = node.attrs?.level;
      const text = textOf(node).trim();

      if ((level === 2 || level === 3) && text) {
        const base = slugifyHeading(text) || `section-${raw.length + 1}`;
        let id = base;
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`;

        used.add(id);
        ids.set(node, id);
        raw.push({ id, text, level });
      }
    }
    node.content?.forEach(visit);
  };
  visit(doc);

  let major = 0;
  let minor = 0;
  const headings = raw.map((item): Heading => {
    // A sub heading that comes before any main heading is treated as a main heading
    if (item.level === 2 || major === 0) {
      major += 1;
      minor = 0;
      return { ...item, number: String(major), depth: 0 };
    }
    minor += 1;
    return { ...item, number: `${major}.${minor}`, depth: 1 };
  });

  return { headings, ids };
}