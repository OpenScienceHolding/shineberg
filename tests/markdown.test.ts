import { describe, expect, it } from "vitest";
import { markdownFor, markdownResponse } from "../app/lib/markdown-response";
import { getPublishedPosts } from "../app/lib/posts";
import { getContentPage } from "../app/lib/pages";

function visibleText(markdown: string): string {
  return markdown
    .replace(/^---[\s\S]*?---/, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#*`>_-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

describe("Markdown responses", () => {
  it("serves the home page as nonempty Markdown with links", async () => {
    const res = markdownResponse("/");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(res.headers.get("vary")).toBe("Accept");
    const body = await res.text();
    expect(body.startsWith("# Sharon Shineberg")).toBe(true);
    expect(body).toContain("## How I work");
    expect(body).toContain("https://shineberg.com/how-to-work");
    expect(body).toContain("Blond 2.0");
  });

  it("answers unknown paths with a Markdown 404 that links to llms.txt and the sitemap", async () => {
    const res = markdownResponse("/__ora-404-probe");
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(res.headers.get("vary")).toBe("Accept");
    const body = await res.text();
    expect(visibleText(body).length).toBeGreaterThan(20);
    expect(body).toContain("https://shineberg.com/llms.txt");
    expect(body).toContain("https://shineberg.com/sitemap.xml");
  });

  it("serves published posts and 404s unknown slugs", () => {
    for (const post of getPublishedPosts()) {
      const { status, body } = markdownFor(`/blog/${post.slug}`);
      expect(status).toBe(200);
      expect(body).toContain(`# ${post.title}`);
    }
    expect(markdownFor("/blog/does-not-exist").status).toBe(404);
    expect(markdownFor("/blog").status).toBe(200);
  });

  it("serves /contact and /privacy from the same source as the HTML page", () => {
    for (const slug of ["contact", "privacy"] as const) {
      const page = getContentPage(slug);
      const { status, body } = markdownFor(`/${slug}`);
      expect(status).toBe(200);
      expect(body).toContain(page.content);
    }
  });
});

describe("trust pages", () => {
  it.each(["contact", "privacy"] as const)(
    "%s has at least 500 characters of content",
    (slug) => {
      const page = getContentPage(slug);
      expect(visibleText(page.content).length).toBeGreaterThanOrEqual(500);
    },
  );
});
