/**
 * Which paths answer `Accept: text/markdown`, and how.
 *
 * Kept free of Node APIs so proxy.ts can import it.
 *
 * - "markdown": a Markdown version exists (blog slugs are checked by the handler).
 * - "html": a real page with no Markdown version. It is served as HTML, never
 *   as a false 404.
 * - "unknown": no such page. The handler answers with a Markdown 404.
 */

/** Internal route that renders the Markdown responses. */
export const MARKDOWN_ROUTE = "/agent-md";

export const MARKDOWN_PATHS = ["/", "/blog", "/contact", "/privacy"] as const;

export const HTML_ONLY_PATHS = [
  "/about",
  "/how-to-work",
  "/strategy",
  "/agent",
  "/guide",
  "/lonoda",
  "/book",
  "/weloveluka",
  "/opengraph-image",
] as const;

export type PathKind = "markdown" | "html" | "unknown";

export function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.replace(/\/+$/, "") || "/";
  }
  return pathname || "/";
}

export function classifyPath(pathname: string): PathKind {
  const path = normalizePath(pathname);
  if ((MARKDOWN_PATHS as readonly string[]).includes(path)) return "markdown";
  if (/^\/blog\/[^/]+$/.test(path)) return "markdown";
  if ((HTML_ONLY_PATHS as readonly string[]).includes(path)) return "html";
  if (path.startsWith("/weloveluka/")) return "html";
  return "unknown";
}
