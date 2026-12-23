import { Fragment, type ReactNode } from "react";
import { buildGlossaryMatcher, type GlossaryMatcher } from "@/features/reader/lib/glossary";
import { textOf, type DocMark, type DocNode } from "@/lib/content";
import { CodeBlock } from "@/features/reader/components/code-block";

const SAFE_HREF = /^(https?:\/\/|mailto:|\/|#)/i;
const CLOUDINARY = "https://res.cloudinary.com/";
const YOUTUBE_ID = /\/embed\/([\w-]{11})/;

type Ids = Map<DocNode, string>;

interface Ctx {
  ids: Ids;
  // null = no glossary words here (the glossary is empty, or inside a heading)
  glossary: GlossaryMatcher | null;
  // Words that already got their tooltip in this article
  used: Set<string>;
}

function GlossaryTerm({ word, meaning }: { word: string; meaning: string }) {
  return (
    <span className="glossary-term" tabIndex={0}>
      {word}
      <span role="tooltip" className="glossary-tip">
        {meaning}
      </span>
    </span>
  );
}

// Only the first time a word appears in the article gets a tooltip
function withGlossary(text: string, ctx: Ctx): ReactNode {
  const matcher = ctx.glossary;
  if (!matcher) return text;

  const parts: ReactNode[] = [];
  let last = 0;

  for (const match of text.matchAll(matcher.pattern)) {
    const word = match[0];
    const key = word.toLowerCase();
    const meaning = matcher.meanings.get(key);
    if (!meaning || ctx.used.has(key)) continue;

    ctx.used.add(key);
    const start = match.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(<GlossaryTerm key={start} word={word} meaning={meaning} />);
    last = start + word.length;
  }

  if (parts.length === 0) return text;
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function applyMarks(text: ReactNode, marks: DocMark[] = []): ReactNode {
  return marks.reduce<ReactNode>((child, mark, index) => {
    switch (mark.type) {
      case "bold":
        return <strong key={index}>{child}</strong>;
      case "italic":
        return <em key={index}>{child}</em>;
      case "underline":
        return <u key={index}>{child}</u>;
      case "strike":
        return <s key={index}>{child}</s>;
      case "code":
        return <code key={index}>{child}</code>;
      case "link": {
        const href = typeof mark.attrs?.href === "string" ? mark.attrs.href : "";
        if (!SAFE_HREF.test(href)) return child;
        const external = /^https?:\/\//i.test(href);
        return (
          <a key={index} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {child}
          </a>
        );
      }
      default:
        return child;
    }
  }, text);
}

function renderChildren(nodes: DocNode[] | undefined, ctx: Ctx): ReactNode {
  return nodes?.map((node, index) => renderNode(node, index, ctx));
}

function renderNode(node: DocNode, key: number, ctx: Ctx): ReactNode {
  switch (node.type) {
    case "text": {
      const text = node.text ?? "";
      // Links and inline code are left as they are
      const skip = node.marks?.some((mark) => mark.type === "link" || mark.type === "code");
      return <Fragment key={key}>{applyMarks(skip ? text : withGlossary(text, ctx), node.marks)}</Fragment>;
    }

    case "paragraph":
      return node.content?.length ? <p key={key}>{renderChildren(node.content, ctx)}</p> : null;

    case "heading": {
      const Tag = node.attrs?.level === 3 ? "h3" : "h2";
      const id = ctx.ids.get(node);

      return (
        <Tag key={key} id={id}>
          {renderChildren(node.content, { ...ctx, glossary: null })}
          {id && (
            <a href={`#${id}`} className="heading-anchor" aria-label="Link to this section">
              #
            </a>
          )}
        </Tag>
      );
    }

    case "bulletList":
      return <ul key={key}>{renderChildren(node.content, ctx)}</ul>;
    case "orderedList":
      return <ol key={key}>{renderChildren(node.content, ctx)}</ol>;
    case "listItem":
      return <li key={key}>{renderChildren(node.content, ctx)}</li>;
    case "blockquote":
      return <blockquote key={key}>{renderChildren(node.content, ctx)}</blockquote>;

    case "codeBlock":
      return <CodeBlock key={key} code={textOf(node)} />;

    case "horizontalRule":
      return <hr key={key} />;
    case "hardBreak":
      return <br key={key} />;

    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      // The backend accepts only Cloudinary images. This is a second check.
      if (!src.startsWith(CLOUDINARY)) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";

      return (
        <figure key={key}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} loading="lazy" decoding="async" />
        </figure>
      );
    }

    case "youtube": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      const id = YOUTUBE_ID.exec(src)?.[1];
      if (!id) return null;

      return (
        <iframe
          key={key}
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title="YouTube video player"
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      );
    }

    default:
      return null;
  }
}

export function PostContent({ doc, ids }: { doc: DocNode; ids: Ids }) {
  const ctx: Ctx = { ids, glossary: buildGlossaryMatcher(), used: new Set() };

  return (
    <div id="post-content" className="prose-post">
      {renderChildren(doc.content, ctx)}
    </div>
  );
}