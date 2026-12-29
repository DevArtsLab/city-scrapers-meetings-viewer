# Docs drift report

12 finding(s) across 11 claims (4 muted).

Standing view: [/docs/conflicts](/docs/conflicts). Machine-readable: [docs-platform/drift/findings.json](findings.json).

## @msrezaie

- **meeting.status vocabulary** (prompt) `[73df694ee193ed6a]`
  - master: `docs-platform/sources/city-scrapers-core/constants.py` = null
  - source: `data/scrapers/test_spider1.json` = null
    - extractor pattern did not match - the source moved or was reworded
  - action: Check the extractor pattern in docs-platform/drift/claims.ts against data/scrapers/test_spider1.json.
- **meeting.status vocabulary** (prompt) `[8cfa00a92071cc63]`
  - master: `docs-platform/sources/city-scrapers-core/constants.py` = null
  - source: `data/scrapers/test_spider2.json` = null
    - extractor pattern did not match - the source moved or was reworded
  - action: Check the extractor pattern in docs-platform/drift/claims.ts against data/scrapers/test_spider2.json.
- **meeting.status vocabulary** (prompt) `[ebb657a9539956aa]`
  - master: `docs-platform/sources/city-scrapers-core/constants.py` = null
  - source: `data/scrapers/test_spider3_duplicates.json` = null
    - extractor pattern did not match - the source moved or was reworded
  - action: Check the extractor pattern in docs-platform/drift/claims.ts against data/scrapers/test_spider3_duplicates.json.
- **meeting.classification vocabulary** (prompt) `[f17295b7d2e9fcc1]`
  - master: `docs-platform/sources/city-scrapers-core/constants.py` = null
  - source: `data/scrapers/test_spider1.json` = null
    - extractor pattern did not match - the source moved or was reworded
  - action: Check the extractor pattern in docs-platform/drift/claims.ts against data/scrapers/test_spider1.json.
- **meeting.classification vocabulary** (prompt) `[1367b14b089acfa0]`
  - master: `docs-platform/sources/city-scrapers-core/constants.py` = null
  - source: `data/scrapers/test_spider2.json` = null
    - extractor pattern did not match - the source moved or was reworded
  - action: Check the extractor pattern in docs-platform/drift/claims.ts against data/scrapers/test_spider2.json.
- **meeting.classification vocabulary** (prompt) `[46a7576cf4a47751]`
  - master: `docs-platform/sources/city-scrapers-core/constants.py` = null
  - source: `data/scrapers/test_spider3_duplicates.json` = null
    - extractor pattern did not match - the source moved or was reworded
  - action: Check the extractor pattern in docs-platform/drift/claims.ts against data/scrapers/test_spider3_duplicates.json.
- **meeting.start / meeting.end timezone convention** (prompt) `[a94b4a082e3cb1a6]`
  - master: `docs-platform/sources/city-scrapers-development-guide.md` = null
  - source: `data/scrapers/test_spider1.json` = null
    - extractor pattern did not match - the source moved or was reworded
  - action: Check the extractor pattern in docs-platform/drift/claims.ts against data/scrapers/test_spider1.json.
- **mirrored source freshness: docs-platform/sources/city-scrapers-core/constants.py** (prompt) `[aef97043647721ea]`
  - master: `docs-platform/sources/city-scrapers-core/constants.py` = null
  - source: `docs-platform/sources/city-scrapers-core/constants.py` = null
    - snapshot from 2026-09-14 is older than 30 days - re-sync from origin
  - action: Re-sync docs-platform/sources/city-scrapers-core/constants.py from its upstream origin and bump synced_at in sources.json.
- **mirrored source freshness: docs-platform/sources/city-scrapers-development-guide.md** (prompt) `[14060e145ac6ac05]`
  - master: `docs-platform/sources/city-scrapers-development-guide.md` = null
  - source: `docs-platform/sources/city-scrapers-development-guide.md` = null
    - snapshot from 2026-09-12 is older than 90 days - re-sync from origin
  - action: Re-sync docs-platform/sources/city-scrapers-development-guide.md from its upstream origin and bump synced_at in sources.json.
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
- **mirrored source freshness: docs-platform/sources/skills/spider-review/SKILL.md** (prompt) `[1fb876b4363018c1]`
  - master: `docs-platform/sources/skills/spider-review/SKILL.md` = null
  - source: `docs-platform/sources/skills/spider-review/SKILL.md` = null
    - snapshot from 2026-09-12 is older than 90 days - re-sync from origin
  - action: Re-sync docs-platform/sources/skills/spider-review/SKILL.md from its upstream origin and bump synced_at in sources.json.

## Muted

- `[f820fd38c779b57a]` **meeting.status vocabulary** in `docs-platform/sources/city-scraper-project-tech-guide.md` - Mirror mirrors the upstream tech guide verbatim; upstream writes CANCELED where constants.py uses cancelled. Cannot edit the mirror.
- `[830d425dea6f0715]` **meeting.status vocabulary** in `docs-platform/sources/city-scrapers-development-guide.md` - Mirror mirrors the upstream development guide verbatim; its status table omits confirmed. Cannot edit the mirror.
- `[e2c9f2505e27c7e0]` **meeting.status vocabulary** in `docs-platform/sources/skills/spider-review/SKILL.md` - Mirror mirrors the upstream spider-review SKILL.md verbatim; it omits confirmed from the status list. Cannot edit the mirror.
- `[dcc71a2b070b5c50]` **meeting.classification vocabulary** in `docs-platform/sources/city-scraper-project-tech-guide.md` - Mirror mirrors the upstream tech guide verbatim; upstream uses legacy COUNCIL/UNCLASSIFIED names not present in constants.py. Cannot edit the mirror.

---
To accept a finding as known-correct, add its fingerprint to `docs-platform/drift/mutes.json` with a reason. Mutes expire automatically when the disagreeing values change.
