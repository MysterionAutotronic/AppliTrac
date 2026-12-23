import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Zwei PDFs mit je höchstens 10 MB, der Standard wäre 1 MB
    serverActions: { bodySizeLimit: "21mb" },
  },
};

export default nextConfig;
