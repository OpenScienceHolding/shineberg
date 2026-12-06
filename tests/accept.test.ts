import { describe, expect, it } from "vitest";
import { prefersMarkdown } from "../app/lib/accept";

describe("prefersMarkdown", () => {
  it("selects Markdown when text/markdown is asked for", () => {
    expect(prefersMarkdown("text/markdown")).toBe(true);
    expect(prefersMarkdown("text/markdown, text/html;q=0.9")).toBe(true);
    expect(prefersMarkdown("text/html;q=0.5, text/markdown")).toBe(true);
    expect(prefersMarkdown("TEXT/MARKDOWN; charset=utf-8")).toBe(true);
    expect(prefersMarkdown("text/markdown, */*")).toBe(true);
  });

  it("keeps HTML for browsers, wildcards and missing headers", () => {
    expect(
      prefersMarkdown(
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,*/*;q=0.8",
      ),
    ).toBe(false);
    expect(prefersMarkdown("*/*")).toBe(false);
    expect(prefersMarkdown("text/*")).toBe(false);
    expect(prefersMarkdown("text/html")).toBe(false);
    expect(prefersMarkdown("")).toBe(false);
    expect(prefersMarkdown(null)).toBe(false);
  });

  it("respects q-values", () => {
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false);
    expect(prefersMarkdown("text/html, text/markdown;q=0.8")).toBe(false);
    expect(prefersMarkdown("text/html;q=0.8, text/markdown;q=0.8")).toBe(true);
    expect(prefersMarkdown("text/markdown;q=abc")).toBe(false);
  });
});
