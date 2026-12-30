import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Read from disk by the page, so it has to be deployed with it.
  outputFileTracingIncludes: { "/ai": ["./PROMPT.md"] },
  experimental: {
    staleTimes: { dynamic: 300 },
  },
};

export default nextConfig;
