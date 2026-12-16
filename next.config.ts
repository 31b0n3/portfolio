import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/blog": ["./blog/*/README.md"],
  },
};

export default nextConfig;
