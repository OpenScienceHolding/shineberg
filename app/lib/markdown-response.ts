import {
  buildBlogIndexMarkdown,
  buildContentPageMarkdown,
  buildHomeMarkdown,
  buildNotFoundMarkdown,
  buildPostMarkdown,
  MARKDOWN_HEADERS,
} from "./markdown";
import { getContentPage } from "./pages";
import { getPublishedPost, getPublishedPosts } from "./posts";
import { SITE_URL } from "./site";

/** Markdown body and status for a public page path. Unknown paths get a 404. */
export function markdownFor(pathname: string): { status: number; body: string } {
  if (pathname === "/") return { status: 200, body: buildHomeMarkdown() };
  if (pathname === "/contact" || pathname === "/privacy") {
    const page = getContentPage(pathname.slice(1) as "contact" | "privacy");
    return { status: 200, body: buildContentPageMarkdown(page) };
  }
  if (pathname === "/blog") {
    return { status: 200, body: buildBlogIndexMarkdown(getPublishedPosts()) };
  }
  const blog = /^\/blog\/([^/]+)$/.exec(pathname);
  if (blog) {
    const post = getPublishedPost(blog[1]);
    if (post) return { status: 200, body: buildPostMarkdown(post) };
  }
  return { status: 404, body: buildNotFoundMarkdown(pathname) };
}

export function markdownResponse(pathname: string): Response {
  const { status, body } = markdownFor(pathname);
  const headers: Record<string, string> = {
    ...MARKDOWN_HEADERS,
    "Cache-Control": "public, max-age=0, must-revalidate",
    "X-Robots-Tag": "noindex",
  };
  if (status === 200) {
    headers.Link = `<${SITE_URL}${pathname === "/" ? "" : pathname}>; rel="canonical"`;
  }
  return new Response(body, { status, headers });
}
