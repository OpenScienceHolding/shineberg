import { describe, expect, it } from "vitest";
import { buildLlmsTxt } from "../app/lib/llms";

describe("llms.txt", () => {
  const txt = buildLlmsTxt();

  it("keeps the llmstxt.org shape: H1, blockquote summary, H2 link lists", () => {
    const lines = txt.split("\n");
    expect(lines[0]).toBe("# Sharon Shineberg");
    expect(txt).toMatch(/^> .+/m);
    const sections = txt.split(/^## /m).slice(1);
    expect(sections.length).toBeGreaterThan(0);
    for (const section of sections) {
      const body = section.split("\n").slice(1).filter((l) => l.trim() !== "");
      for (const line of body) {
        expect(line, `in ## ${section.split("\n")[0]}`).toMatch(/^- \[[^\]]+\]\([^)]+\)/);
      }
    }
  });

  it("has a When to use this section with concrete jobs and how to make contact", () => {
    const section = txt.split("## When to use this\n")[1]?.split(/^## /m)[0] ?? "";
    expect(section).not.toBe("");
    expect(section).toContain("/strategy");
    expect(section).toContain("https://reeftrh.com");
    expect(section).toContain("/book");
    expect(section).toContain("ec2tee@mail.instinct.com");
  });

  it("lists the contact and privacy pages", () => {
    expect(txt).toContain("https://shineberg.com/contact");
    expect(txt).toContain("https://shineberg.com/privacy");
  });
});
