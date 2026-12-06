/**
 * Accept-header negotiation between HTML and Markdown.
 *
 * Markdown wins only when the client names `text/markdown` explicitly with a
 * q-value above zero that is at least as high as the q-value it gives
 * `text/html`. Wildcards (`*\/*`, `text/*`) never select Markdown, so browsers
 * and clients that send no Accept header keep getting HTML.
 */

type MediaRange = { type: string; q: number };

function parseAccept(header: string): MediaRange[] {
  return header
    .split(",")
    .map((part) => {
      const [rawType, ...params] = part.split(";");
      let q = 1;
      for (const param of params) {
        const [key, value] = param.split("=").map((s) => s.trim());
        if (key.toLowerCase() === "q") {
          const parsed = Number(value);
          q = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), 1) : 0;
        }
      }
      return { type: rawType.trim().toLowerCase(), q };
    })
    .filter((range) => range.type !== "");
}

function explicitQ(ranges: MediaRange[], type: string): number | undefined {
  const matches = ranges.filter((range) => range.type === type);
  if (matches.length === 0) return undefined;
  return Math.max(...matches.map((range) => range.q));
}

export function prefersMarkdown(accept: string | null | undefined): boolean {
  if (!accept) return false;
  const ranges = parseAccept(accept);
  const markdown = explicitQ(ranges, "text/markdown");
  if (markdown === undefined || markdown <= 0) return false;
  const html = explicitQ(ranges, "text/html") ?? 0;
  return markdown >= html;
}
