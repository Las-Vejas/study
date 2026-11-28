import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output gives a small self-contained server for the Docker image.
  output: "standalone",
  // Docs Markdown is read at runtime (MCP read_docs, /docs/*.md), so ship it with the server.
  outputFileTracingIncludes: { "/**": ["./docs/**/*.md"] },
  async rewrites() {
    return [{ source: "/docs/:slug([a-z0-9-]+).md", destination: "/api/docs/:slug" }];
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
