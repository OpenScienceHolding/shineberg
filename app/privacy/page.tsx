import type { Metadata } from "next";
import { ContentPageView } from "../components/ContentPageView";
import { getContentPage } from "../lib/pages";
import { SITE_URL } from "../lib/site";

const page = getContentPage("privacy");

export const metadata: Metadata = {
  title: `${page.title} | Sharon Shineberg`,
  description: page.description,
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return <ContentPageView page={page} />;
}
