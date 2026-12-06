import { NextResponse, type NextRequest } from "next/server";
import { prefersMarkdown } from "./app/lib/accept";
import {
  classifyPath,
  MARKDOWN_ROUTE,
  type PathKind,
} from "./app/lib/agent-routes";

/**
 * Markdown content negotiation for agents (acceptmarkdown.com).
 *
 * `Accept: text/markdown` on a page with a Markdown version, or on a path that
 * does not exist, is rewritten to the Markdown route handler. Everything else
 * continues to the normal HTML page.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const kind = classifyPath(pathname);

  if (
    (request.method !== "GET" && request.method !== "HEAD") ||
    !prefersMarkdown(request.headers.get("accept")) ||
    kind === "html" ||
    pathname === MARKDOWN_ROUTE ||
    pathname.startsWith(`${MARKDOWN_ROUTE}/`)
  ) {
    return htmlResponse(kind);
  }

  const url = request.nextUrl.clone();
  url.pathname =
    pathname === "/" ? MARKDOWN_ROUTE : `${MARKDOWN_ROUTE}${pathname}`;
  return NextResponse.rewrite(url);
}

/** HTML pass-through. Paths that also answer in Markdown say so in Vary. */
function htmlResponse(kind: PathKind) {
  const response = NextResponse.next();
  if (kind !== "html") response.headers.set("Vary", "Accept");
  return response;
}

export const config = {
  // Pages only: skip Next internals, /.well-known and any path with a file
  // extension (llms.txt, sitemap.xml, robots.txt, favicon.ico, public files).
  matcher: ["/((?!_next/|\\.well-known/|.*\\.[^/]+$).*)"],
};
