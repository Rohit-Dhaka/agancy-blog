import { Fragment, type ReactNode } from "react";
import { textOf, type DocMark, type DocNode } from "@/lib/content";
import { CodeBlock } from "./code-block";

const SAFE_HREF = /^(https?:\/\/|mailto:|\/|#)/i;
const CLOUDINARY = "https://res.cloudinary.com/";
const YOUTUBE_ID = /\/embed\/([\w-]{11})/;

type Ids = Map<DocNode, string>;

function applyMarks(text: string, marks: DocMark[] = []): ReactNode {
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

function renderChildren(nodes: DocNode[] | undefined, ids: Ids): ReactNode {
  return nodes?.map((node, index) => renderNode(node, index, ids));
}

function renderNode(node: DocNode, key: number, ids: Ids): ReactNode {
  switch (node.type) {
    case "text":
      return <Fragment key={key}>{applyMarks(node.text ?? "", node.marks)}</Fragment>;

    case "paragraph":
      return node.content?.length ? <p key={key}>{renderChildren(node.content, ids)}</p> : null;

    case "heading": {
      const Tag = node.attrs?.level === 3 ? "h3" : "h2";
      const id = ids.get(node);

      return (
        <Tag key={key} id={id}>
          {renderChildren(node.content, ids)}
          {id && (
            <a href={`#${id}`} className="heading-anchor" aria-label="Link to this section">
              #
            </a>
          )}
        </Tag>
      );
    }

    case "bulletList":
      return <ul key={key}>{renderChildren(node.content, ids)}</ul>;
    case "orderedList":
      return <ol key={key}>{renderChildren(node.content, ids)}</ol>;
    case "listItem":
      return <li key={key}>{renderChildren(node.content, ids)}</li>;
    case "blockquote":
      return <blockquote key={key}>{renderChildren(node.content, ids)}</blockquote>;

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
  return (
    <div id="post-content" className="prose-post">
      {renderChildren(doc.content, ids)}
    </div>
  );
}