import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages, served under /ImpostorGame.
  output: "export",
  basePath: "/ImpostorGame",
  images: { unoptimized: true },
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
