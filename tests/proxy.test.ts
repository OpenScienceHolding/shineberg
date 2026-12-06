import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "../proxy";
import { classifyPath, HTML_ONLY_PATHS, MARKDOWN_PATHS } from "../app/lib/agent-routes";
import { PAGE_SOURCE } from "../app/lib/content-dates";

function run(path: string, accept: string, method = "GET") {
  return proxy(
    new NextRequest(`https://shineberg.com${path}`, {
      method,
      headers: { accept },
    }),
  );
}

const rewriteOf = (res: Response) => res.headers.get("x-middleware-rewrite");

describe("classifyPath", () => {
  it("classifies every sitemap page as a real page, never unknown", () => {
    for (const route of Object.keys(PAGE_SOURCE)) {
      expect(classifyPath(route || "/"), route || "/").not.toBe("unknown");
    }
  });

  it("does not list a path as both Markdown and HTML-only", () => {
    for (const path of MARKDOWN_PATHS) {
      expect((HTML_ONLY_PATHS as readonly string[]).includes(path)).toBe(false);
    }
  });

  it("sends blog slugs to the Markdown handler and normalizes trailing slashes", () => {
    expect(classifyPath("/blog/anything")).toBe("markdown");
    expect(classifyPath("/contact/")).toBe("markdown");
    expect(classifyPath("/blog/a/b")).toBe("unknown");
    expect(classifyPath("/nope")).toBe("unknown");
  });
});

describe("proxy", () => {
  it("rewrites Markdown requests for the home page", () => {
    expect(rewriteOf(run("/", "text/markdown"))).toBe("https://shineberg.com/agent-md");
  });

  it("rewrites Markdown requests for unknown paths so they get a Markdown 404", () => {
    expect(rewriteOf(run("/__probe", "text/markdown"))).toBe(
      "https://shineberg.com/agent-md/__probe",
    );
  });

  it("leaves HTML requests and HTML-only pages alone", () => {
    expect(rewriteOf(run("/", "text/html"))).toBeNull();
    expect(rewriteOf(run("/about", "text/markdown"))).toBeNull();
    expect(rewriteOf(run("/book", "text/markdown"))).toBeNull();
    expect(rewriteOf(run("/", "text/markdown", "POST"))).toBeNull();
  });

  it("sets Vary: Accept on the proxy pass-through (Next may replace it on static pages)", () => {
    expect(run("/", "text/html").headers.get("vary")).toBe("Accept");
  });
});
