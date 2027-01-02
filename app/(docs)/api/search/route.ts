import { getPublicPages } from "@/lib/docs-source";
import { createSearchAPI } from "fumadocs-core/search/server";

// Static index export: GET serves the full orama database so search works
// without a server; clients use the static search dialog.
export const revalidate = false;

export const { staticGET: GET } = createSearchAPI("advanced", {
  language: "english",
  indexes: getPublicPages().map((page) => ({
    title: page.data.title,
    description: page.data.description,
    url: page.url,
    id: page.url,
    structuredData: page.data.structuredData,
  })),
});
