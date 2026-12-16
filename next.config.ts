import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/tdl", destination: "/tdl/index.html" },
      { source: "/tdl/overlay", destination: "/tdl/overlay.html" },
    ];
  },
  outputFileTracingIncludes: {
    "/blog": ["./blog/*/README.md"],
  },
};

export default nextConfig;
