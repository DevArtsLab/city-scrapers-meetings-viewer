import { notFound } from "next/navigation";
import { getPublicPages, isInternalPage, source } from "@/lib/docs-source";

/**
 * Raw-Markdown companion route for docs pages. proxy.ts rewrites
 * `/docs/<page>.md` to `/api/docs-md/<page>`, so every published page has a
 * matching `.md` URL that serves its processed Markdown body.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug?: string[] }> }
) {
  const { slug } = await params;
  // Path segments carry a .md suffix (see generateStaticParams) so exported
  // files like agents.md never collide with the agents/ directory.
  const last = slug?.length ? slug[slug.length - 1].replace(/\.md$/, "") : "";
  const page = source.getPage([...(slug ?? []).slice(0, -1), last]);
  if (!page || isInternalPage(page)) notFound();
  const body = await page.data.getText("processed");
  return new Response(`# ${page.data.title}\n\n${body}`, {
    headers: { "content-type": "text/markdown; charset=utf-8" },
  });
}

export function generateStaticParams() {
  return getPublicPages()
    .filter((page) => page.slugs.length > 0)
    .map((page) => ({
      slug: [
        ...page.slugs.slice(0, -1),
        `${page.slugs[page.slugs.length - 1]}.md`,
      ],
    }));
}

export const dynamic = "force-static";
