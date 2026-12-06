import { faqsFromPost, type Post } from "./posts";
import { SHARON_ID, SITE_URL } from "./site";

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const PERSON_DESCRIPTION =
  "Sharon Shineberg is an entrepreneur and advisor based in Ramat Gan, Israel, who works with founders, teams and executives from day one - combining strategic analysis with hands-on building. He founded a market research business, the micro-video social network Mela and the AI company lezel, and co-founded the fintech startup Feezback, and now runs Reef TRH, an AI strategy and execution agency, with Raviv. His current ventures also include The Last Founder podcast and unschool.live.";

/** The Person node, shared by every page that publishes one. */
export const personJsonLd = {
  "@type": "Person",
  "@id": SHARON_ID,
  name: "Sharon Shineberg",
  url: SITE_URL,
  jobTitle: "Advisor and companion to ventures from day one",
  description: PERSON_DESCRIPTION,
  sameAs: [
    "https://www.linkedin.com/in/sharonshineberg/",
    "https://www.facebook.com/shinebergsharon",
  ],
};

export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    personJsonLd,
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Sharon Shineberg",
      description:
        "Advisor and companion to ventures from day one. Direct talk, defined scope, real partnership. For AI strategy and execution, see Reef TRH.",
      publisher: { "@id": SHARON_ID },
    },
  ],
};

export function postUrl(post: Post): string {
  return `${SITE_URL}/blog/${post.slug}`;
}

export function blogPostingJsonLd(post: Post) {
  const url = postUrl(post);
  const image = post.ogImage
    ? post.ogImage.startsWith("http")
      ? post.ogImage
      : new URL(post.ogImage, SITE_URL).href
    : undefined;

  return {
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    url,
    mainEntityOfPage: url,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    ...(image ? { image } : {}),
    author: { "@id": SHARON_ID },
  };
}

export function blogIndexJsonLd(posts: Post[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    url: `${SITE_URL}/blog`,
    name: "Blog",
    description:
      "Thoughts on building, innovation, agents, and the projects in lonoda.",
    publisher: { "@id": SHARON_ID },
    blogPost: posts.map(blogPostingJsonLd),
  };
}

export function faqPageJsonLd(post: Post) {
  const faqs = faqsFromPost(post.content);
  if (faqs.length === 0) return null;
  const url = postUrl(post);
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function blogPostPageJsonLd(post: Post) {
  return {
    "@context": "https://schema.org",
    "@graph": [personJsonLd, blogPostingJsonLd(post)],
  };
}
