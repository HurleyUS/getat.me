/**
 * Zero-dependency rehype HAST allowlist sanitizer for TipTap HTML stored in posts.
 * Keeps safe formatting tags emitted by `TiptapEditor` (`p`, `strong`, `a`, `img`, etc.),
 * drops dangerous subtrees (`script`, `style`, `iframe`, etc.) completely, strips all
 * event handlers and inline styles, and permits only `http:`/`https:` URLs on `a.href`/`img.src`.
 */

import { isSafeHttpUrl } from "./plans";

interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
}

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "s",
  "del",
  "u",
  "code",
  "pre",
  "h1",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "blockquote",
  "hr",
  "a",
  "img",
  "span",
]);

const DROP_SUBTREE_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "svg",
  "math",
  "form",
  "input",
  "textarea",
  "button",
  "select",
  "option",
  "noscript",
  "template",
]);

const MAX_HAST_DEPTH = 32;

function sanitizeProperties(
  tagName: string,
  properties?: Record<string, unknown>,
): Record<string, unknown> {
  if (!properties) return {};
  const clean: Record<string, unknown> = {};

  if (tagName === "a") {
    if (isSafeHttpUrl(properties.href)) {
      clean.href = properties.href.trim();
      clean.rel = "noopener noreferrer nofollow";
      clean.target = "_blank";
    }
    if (typeof properties.title === "string") {
      clean.title = properties.title.slice(0, 200);
    }
  } else if (tagName === "img") {
    if (isSafeHttpUrl(properties.src)) {
      clean.src = properties.src.trim();
    }
    if (typeof properties.alt === "string") {
      clean.alt = properties.alt.slice(0, 200);
    }
    if (typeof properties.title === "string") {
      clean.title = properties.title.slice(0, 200);
    }
  }

  return clean;
}

export function sanitizeHastTree(node: HastNode, depth = 0): HastNode {
  if (!node.children || !Array.isArray(node.children)) {
    return node;
  }

  if (depth >= MAX_HAST_DEPTH) {
    node.children = [];
    return node;
  }

  const nextChildren: HastNode[] = [];

  for (const child of node.children) {
    if (child.type === "text") {
      nextChildren.push(child);
      continue;
    }

    if (child.type !== "element" || !child.tagName) {
      // Drop comments, raw nodes, doctypes, and unknown node types.
      continue;
    }

    const tag = child.tagName.toLowerCase();

    if (DROP_SUBTREE_TAGS.has(tag)) {
      continue;
    }

    const sanitizedChild = sanitizeHastTree(
      {
        ...child,
        tagName: tag,
        children: child.children ? [...child.children] : undefined,
      },
      depth + 1,
    );

    if (ALLOWED_TAGS.has(tag)) {
      sanitizedChild.properties = sanitizeProperties(tag, child.properties);
      // Drop <img> elements without a valid safe http(s) src.
      if (tag === "img" && !sanitizedChild.properties.src) {
        continue;
      }
      nextChildren.push(sanitizedChild);
    } else if (sanitizedChild.children && sanitizedChild.children.length > 0) {
      // Unwrap harmless unknown containers (e.g. <div>, <section>) without spread stack overflow.
      for (const unwrapped of sanitizedChild.children) {
        nextChildren.push(unwrapped);
      }
    }
  }

  node.children = nextChildren;
  return node;
}

export function rehypeSanitizeTiptap() {
  return (tree: HastNode) => {
    sanitizeHastTree(tree);
  };
}
