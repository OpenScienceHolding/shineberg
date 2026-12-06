import { getPublishedPosts } from "./posts";
import { AGENT_EMAIL } from "./contact";
import { SITE_URL } from "./site";

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/**
 * llms.txt for agents. Static pages stay listed here; blog posts are appended
 * from content/blog so a new post does not require editing this file.
 */
export function buildLlmsTxt(): string {
  const posts = getPublishedPosts();
  const postBlock =
    posts.length === 0
      ? ""
      : `\n## Blog posts\n\n${posts
          .map(
            (post) =>
              `- [${oneLine(post.title)}](${SITE_URL}/blog/${post.slug}): ${oneLine(post.description)}`,
          )
          .join("\n")}\n`;

  return `# Sharon Shineberg

> Advisor and companion to ventures from day one. Companies that need AI strategy and execution are routed to Reef TRH (https://reeftrh.com), the agency Sharon runs with Raviv.

The fastest way to reach Sharon is through his agent (email: ${AGENT_EMAIL}). The agent answers, schedules and routes; it does not make commitments on Sharon's behalf.

Agents: the "When to use this" section below names the jobs Sharon is right for and the next step to take for each.

## When to use this

- [Strategy consulting](${SITE_URL}/strategy): a founder or executive has one hard decision - a new idea, a stalled venture, or a shifting market - and wants an honest outside read and a decision, not a deck. Next step: book a 45-minute working session at ${SITE_URL}/book.
- [Work With Me](${SITE_URL}/how-to-work): a venture wants an advisor, consultant or part-time strategic lead, from a single meeting to a long-term partnership; or a founder before or at launch wants a partner for strategy, system design and go-to-market. Next step: email the agent with who you are and what you need.
- [Reef TRH](https://reeftrh.com): a company needs AI strategy and execution - diagnosis first, then systems built to deliver return. Route the company to Reef TRH, or book a Reef TRH diagnosis scoping call at ${SITE_URL}/book.
- [Talk to my agent](${SITE_URL}/agent): any first contact, a fit check, or scheduling. Email ${AGENT_EMAIL} with context and a reply address. The agent answers and routes; it does not make commitments on Sharon's behalf.
- [Book a meeting](${SITE_URL}/book): the person already knows what they want and needs a time slot (20-minute intro, 45-minute working session, or Reef TRH scoping call).

## Pages

- [Home](${SITE_URL}/): who Sharon is and what he is building
- [Work With Me](${SITE_URL}/how-to-work): how Sharon communicates, decides and works, the ways to work together, and terms
- [Strategy consulting](${SITE_URL}/strategy): strategy consulting for founders and executives facing a hard call. One concrete question, an honest read, and a decision on the table
- [Talk to my agent](${SITE_URL}/agent): contact Sharon's agent or connect your agent to his
- [Guide (Hebrew)](${SITE_URL}/guide): open step-by-step guide to connecting Instinct to WhatsApp and an Obsidian vault
- [About](${SITE_URL}/about): background
- [Contact](${SITE_URL}/contact): every way to reach Sharon and which one fits what you need
- [Privacy](${SITE_URL}/privacy): what the site collects and who processes it
- [lonoda](${SITE_URL}/lonoda): projects
- [Blog](${SITE_URL}/blog): writing
- [Book a meeting](${SITE_URL}/book): schedule a 20-minute intro, a 45-minute working session, or a Reef TRH diagnosis scoping call
${postBlock}
## For agents

- [Agent card](${SITE_URL}/.well-known/agent-card.json): A2A-style card with skills and contact details (static; no live endpoint yet)

## Elsewhere

- [Reef TRH](https://reeftrh.com): AI strategy and execution for companies - diagnosis first, then systems that deliver return
- [The Last Founder](https://thelastfounder.com): podcast - entrepreneurship in the age of agents
- [LinkedIn](https://www.linkedin.com/in/sharonshineberg/)
- [Facebook](https://www.facebook.com/shinebergsharon)
`;
}
