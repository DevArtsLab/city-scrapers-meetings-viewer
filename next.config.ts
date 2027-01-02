import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keystatic's GitHub storage mode redirects localhost -> 127.0.0.1 for the
  // OAuth callback; Next 16 blocks dev resources cross-origin without this.
  allowedDevOrigins: ["127.0.0.1"],
  // Static export for the workerd-hosted deploy; off for `next dev` so
  // Keystatic's API routes keep working locally. trailingSlash emits every
  // route as */index.* so extensionless route-handler outputs never collide
  // with sibling directories.
  ...(process.env.NEXT_STATIC_EXPORT === "1"
    ? { output: "export" as const, trailingSlash: true }
    : {}),
};

const withMDX = createMDX();

export default withMDX(nextConfig);
