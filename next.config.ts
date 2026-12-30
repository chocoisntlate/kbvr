import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Read from disk by the page, so it has to be deployed with it.
  outputFileTracingIncludes: { "/ai": ["./PROMPT.md"] },
  experimental: {
    // Seconds the browser reuses a page it has opened (dynamic) or preloaded
    // (static): a day. Reloading, or saving anything, clears them all.
    staleTimes: { dynamic: 86400, static: 86400 },
  },
};

export default nextConfig;
