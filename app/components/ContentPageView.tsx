import { MDXRemote } from "next-mdx-remote/rsc";
import { postMdxComponents } from "../lib/post-mdx";
import type { ContentPage } from "../lib/pages";
import { NightShell } from "./NightShell";

export function ContentPageView({ page }: { page: ContentPage }) {
  return (
    <NightShell current={`/${page.slug}`}>
      <article className="max-w-[1240px] mx-auto px-6 py-20">
        <div className="max-w-[760px]">
          <h1 className="font-display font-extrabold text-[clamp(48px,6vw,76px)] leading-[0.98] tracking-[-0.03em] mb-12">
            {page.title}
          </h1>
          <div className="night-copy text-[18px] leading-[1.75] text-bone-2">
            <MDXRemote
              source={page.content}
              components={postMdxComponents}
              options={{ mdxOptions: { format: "md" } }}
            />
          </div>
        </div>
      </article>
    </NightShell>
  );
}
