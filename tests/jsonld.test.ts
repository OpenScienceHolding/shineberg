import { describe, expect, it } from "vitest";
import { homeJsonLd, personJsonLd } from "../app/lib/jsonld";
import { strategyServiceJsonLd } from "../app/lib/strategy";
import { workWithMeJsonLd } from "../app/lib/work-with-me";

function persons(node: unknown): Record<string, unknown>[] {
  if (Array.isArray(node)) return node.flatMap(persons);
  if (node && typeof node === "object") {
    const obj = node as Record<string, unknown>;
    const self = obj["@type"] === "Person" ? [obj] : [];
    return [...self, ...Object.values(obj).flatMap(persons)];
  }
  return [];
}

describe("Person JSON-LD", () => {
  it("has a description", () => {
    expect(typeof personJsonLd.description).toBe("string");
    expect(personJsonLd.description.length).toBeGreaterThan(50);
  });

  it.each([
    ["home", homeJsonLd],
    ["how-to-work", workWithMeJsonLd],
    ["strategy", strategyServiceJsonLd],
  ])("every Person on %s carries the description", (_name, graph) => {
    const found = persons(graph);
    expect(found.length).toBeGreaterThan(0);
    for (const person of found) {
      expect(person.description).toBe(personJsonLd.description);
    }
  });
});
