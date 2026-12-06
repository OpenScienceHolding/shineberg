import type { Metadata } from "next";
import { ContentPageView } from "../components/ContentPageView";
import { getContentPage } from "../lib/pages";
import { SITE_URL } from "../lib/site";

const page = getContentPage("contact");

export const metadata: Metadata = {
  title: `${page.title} | Sharon Shineberg`,
  description: page.description,
  alternates: { canonical: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return <ContentPageView page={page} />;
}
