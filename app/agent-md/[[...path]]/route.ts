import { markdownResponse } from "../../lib/markdown-response";

/**
 * Markdown responses for `Accept: text/markdown`. proxy.ts rewrites page
 * requests here; the public URL stays the page's own URL.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const { path = [] } = await params;
  const pathname = `/${path.join("/")}`.replace(/\/+$/, "") || "/";
  return markdownResponse(pathname);
}
