import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Markdown handler reads content/ at request time; ship it with the function.
  outputFileTracingIncludes: {
    "/agent-md/[[...path]]": ["./content/**/*"],
  },
  async rewrites() {
    return [{ source: "/weloveluka", destination: "/weloveluka/index.html" }];
  },
};

export default nextConfig;
