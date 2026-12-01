import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Static prototype from the design thread, served as-is for review.
  async redirects() {
    return [
      { source: "/prototype", destination: "/prototype/index.html", permanent: false },
      { source: "/live", destination: "/live/index.html", permanent: false },
      { source: "/ogp-lab", destination: "/ogp-lab/index.html", permanent: false },
      { source: "/removal", destination: "/removal/index.html", permanent: false },
    ];
  },
};

export default nextConfig;
