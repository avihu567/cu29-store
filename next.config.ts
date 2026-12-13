import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Dev only: lets a phone on the same Wi-Fi open the local dev server (no effect in production).
  allowedDevOrigins: ["10.0.0.18", "10.0.0.26"],
  partialPrefetching: true,
  async redirects() {
    return [{ source: "/about", destination: "/our-story", permanent: true }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
