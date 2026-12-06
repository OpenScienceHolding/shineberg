import { AGENT_EMAIL } from "./contact";
import { fit, timeline, ways } from "./home-content";
import type { ContentPage } from "./pages";
import type { Post } from "./posts";
import { SITE_URL } from "./site";

/** Headers every Markdown response carries, 200 or 404. */
export const MARKDOWN_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  Vary: "Accept",
} as const;

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** Markdown version of the home page (app/page.tsx). */
export function buildHomeMarkdown(): string {
  return `# Sharon Shineberg

Advisor & companion to ventures, since 2009. From day one to the edge of the unknown.

I work with founders, teams and executives facing uncertainty - combining strategic analysis with hands-on building. Direct talk. Defined scope. Real partnership.

- [Work with me](${SITE_URL}/how-to-work)
- [For companies - Reef TRH](https://reeftrh.com): AI strategy and execution
- [Talk to my agent](${SITE_URL}/agent): email ${AGENT_EMAIL}. It answers, schedules and routes; it does not make commitments on Sharon's behalf.

## 17 years at the edge

${timeline.map((t) => `- **${t.year} - ${t.title}:** ${t.note}`).join("\n")}

## How I work

Three ways in. Pick the one that fits where you are. [See how I work](${SITE_URL}/how-to-work).

${ways
  .map(
    (w) =>
      `### ${w.n}. ${w.title}\n\n${w.body}\n\n- Best for: ${w.bestFor}\n- Starts with: ${w.startsWith}`,
  )
  .join("\n\n")}

## Strategy consulting

Facing a hard call - a new idea, a stalled venture, or a market shifting under you? Bring one concrete question. You'll get an honest read and a decision on the table, not a deck. [Strategy consulting](${SITE_URL}/strategy).

## lonoda - what I'm building

Ventures that walk into unknown territory on purpose. [Explore all projects](${SITE_URL}/lonoda).

- [Reef TRH](https://reeftrh.com) (active, agency): AI strategy and execution for companies. Diagnosis first - then systems built to deliver return. Run together with Raviv.
- [The Last Founder](https://thelastfounder.com) (recording): a podcast where founders build a startup live on camera. No script. No edit.
- unschool.live (exploring): rethinking education through personalized AI learning.

## Is this a fit?

We'll work well together if you:

${fit.map((item) => `- ${item}`).join("\n")}

## Ready to step into the unknown?

The fastest route is my agent - it knows my calendar, my ventures and what I can actually help with.

- [Talk to my agent](${SITE_URL}/agent)
- Email: [sharon@shineberg.com](mailto:sharon@shineberg.com)
- [Book a meeting](${SITE_URL}/book)
- [Contact](${SITE_URL}/contact) · [About](${SITE_URL}/about) · [Privacy](${SITE_URL}/privacy)

More for agents: [llms.txt](${SITE_URL}/llms.txt) · [Sitemap](${SITE_URL}/sitemap.xml)
`;
}

/** Markdown version of a content/pages page (/contact, /privacy). */
export function buildContentPageMarkdown(page: ContentPage): string {
  return `# ${page.title}\n\n${page.content}\n`;
}

export function buildBlogIndexMarkdown(posts: Post[]): string {
  const list =
    posts.length === 0
      ? "No posts yet."
      : posts
          .map(
            (post) =>
              `- [${oneLine(post.title)}](${SITE_URL}/blog/${post.slug}) (${post.date}): ${oneLine(post.description)}`,
          )
          .join("\n");
  return `# Blog\n\nThoughts on building, innovation, agents, and the projects in lonoda.\n\n${list}\n`;
}

export function buildPostMarkdown(post: Post): string {
  const dates = post.updated
    ? `Published ${post.date} · Updated ${post.updated}`
    : `Published ${post.date}`;
  return `# ${post.title}\n\n${dates} · By Sharon Shineberg\n\n> ${oneLine(post.description)}\n\n${post.content}\n`;
}

/** Body of the Markdown 404. Links agents to the site's machine-readable indexes. */
export function buildNotFoundMarkdown(pathname: string): string {
  return `# 404 - Page not found

There is no page at \`${pathname}\` on shineberg.com. It may have moved, or the address may be mistyped.

Where to go instead:

- [llms.txt](${SITE_URL}/llms.txt): a Markdown index of every page on this site, written for agents
- [Sitemap](${SITE_URL}/sitemap.xml): every public URL
- [Home](${SITE_URL}/)
- [Contact](${SITE_URL}/contact): to reach Sharon or his agent (${AGENT_EMAIL})
`;
}
