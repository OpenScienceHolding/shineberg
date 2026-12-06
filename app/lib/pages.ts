import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const PAGES_DIR = path.join(process.cwd(), "content", "pages");

export type ContentPageSlug = "contact" | "privacy";

export type ContentPage = {
  slug: ContentPageSlug;
  title: string;
  description: string;
  /** Markdown body, without frontmatter or the page title. */
  content: string;
};

/**
 * Plain Markdown pages in content/pages. The same file renders the HTML page
 * and the Markdown response, so the two cannot drift apart.
 */
export function getContentPage(slug: ContentPageSlug): ContentPage {
  const file = `${slug}.md`;
  const raw = fs.readFileSync(path.join(PAGES_DIR, file), "utf8");
  const { data, content } = matter(raw);
  for (const field of ["title", "description"] as const) {
    if (typeof data[field] !== "string" || data[field].trim() === "") {
      throw new Error(`content/pages/${file}: "${field}" must be a non-empty string`);
    }
  }
  return {
    slug,
    title: data.title.trim(),
    description: data.description.trim(),
    content: content.trim(),
  };
}
