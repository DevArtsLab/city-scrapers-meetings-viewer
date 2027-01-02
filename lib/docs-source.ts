import { loader } from "fumadocs-core/source";
import { docs } from "collections/server";

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
  // Unlisted files otherwise land in a fallback tree that ships in every
  // page's serialized payload, leaking the internal section's URLs and titles.
  pageTree: { generateFallback: false },
});

// /docs/internal pages are gated by Cloudflare Access at the edge; keep them
// out of public surfaces (search index, sitemap, llms-*.txt, .md routes).
export const isInternalPage = (page: { slugs: string[] }) =>
  page.slugs[0] === "internal";

export const getPublicPages = () =>
  source.getPages().filter((page) => !isInternalPage(page));
