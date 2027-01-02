import type { Metadata } from "next";
import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { notFound } from "next/navigation";
import PageHeader from "@/components/scrapers/PageHeader";
import ScraperWorkspace from "@/components/scrapers/ScraperWorkspace";
import { getScraperOutput, type MeetingRecord } from "@/lib/scraper-data";
import { pageTitle } from "@/lib/site-config";

// Static export prerenders one page per scraper output present in data/;
// dev-only files absent in a deploy simply produce no pages.
export const dynamicParams = false;

export function generateStaticParams(): { spider: string }[] {
  const dir = resolve(process.cwd(), "data", "scrapers");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ spider: f.replace(/\.json$/, "") }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ spider: string }>;
}): Promise<Metadata> {
  const { spider } = await params;
  return {
    title: pageTitle(spider),
    description: `Inspect the JSON output of the ${spider} scraper.`,
  };
}

export default async function SpiderPage({
  params,
}: {
  params: Promise<{ spider: string }>;
}) {
  const { spider } = await params;

  let records: MeetingRecord[];
  try {
    records = await getScraperOutput(spider);
  } catch (error) {
    // Only missing files are 404s; other errors (corrupt JSON, permissions, etc.) fall through to the error boundary.
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      notFound();
    }
    throw error;
  }

  return (
    <>
      <PageHeader
        title={spider}
        backHref="/scrapers"
        backLabel="Back to Scrapers"
      />
      <ScraperWorkspace records={records} />
    </>
  );
}
