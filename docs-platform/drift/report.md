# Docs drift report

2 finding(s) across 11 claims (4 muted).

Standing view: [/docs/conflicts](/docs/conflicts). Machine-readable: [docs-platform/drift/findings.json](findings.json).

## @msrezaie

- **mirrored source freshness: docs-platform/sources/meetings-viewer-technical-specification.md** (prompt) `[3780a433e34d75e5]`
  - master: `docs-platform/sources/meetings-viewer-technical-specification.md` = null
  - source: `docs-platform/sources/meetings-viewer-technical-specification.md` = null
    - snapshot from 2026-09-12 is older than 90 days - re-sync from origin
  - action: Re-sync docs-platform/sources/meetings-viewer-technical-specification.md from its upstream origin and bump synced_at in sources.json.
- **mirrored source freshness: docs-platform/sources/pdw-code-review-issues.mdx** (prompt) `[d55680beea6147cb]`
  - master: `docs-platform/sources/pdw-code-review-issues.mdx` = null
  - source: `docs-platform/sources/pdw-code-review-issues.mdx` = null
    - snapshot from 2026-08-28 is older than 90 days - re-sync from origin
  - action: Re-sync docs-platform/sources/pdw-code-review-issues.mdx from its upstream origin and bump synced_at in sources.json.

## Muted

- `[f820fd38c779b57a]` **meeting.status vocabulary** in `docs-platform/sources/city-scraper-project-tech-guide.md` - Mirror mirrors the upstream tech guide verbatim; upstream writes CANCELED where constants.py uses cancelled. Cannot edit the mirror.
- `[830d425dea6f0715]` **meeting.status vocabulary** in `docs-platform/sources/city-scrapers-development-guide.md` - Mirror mirrors the upstream development guide verbatim; its status table omits confirmed. Cannot edit the mirror.
- `[e2c9f2505e27c7e0]` **meeting.status vocabulary** in `docs-platform/sources/skills/spider-review/SKILL.md` - Mirror mirrors the upstream spider-review SKILL.md verbatim; it omits confirmed from the status list. Cannot edit the mirror.
- `[dcc71a2b070b5c50]` **meeting.classification vocabulary** in `docs-platform/sources/city-scraper-project-tech-guide.md` - Mirror mirrors the upstream tech guide verbatim; upstream uses legacy COUNCIL/UNCLASSIFIED names not present in constants.py. Cannot edit the mirror.

---
To accept a finding as known-correct, add its fingerprint to `docs-platform/drift/mutes.json` with a reason. Mutes expire automatically when the disagreeing values change.
