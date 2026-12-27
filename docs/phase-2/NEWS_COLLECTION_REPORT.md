# Phase 2 — News collection report

## Result

The news collector is implemented in the local `ai-codebase-documenter` project. It reads public RSS feeds, filters by publication time and stores article metadata in SQLite.

## Live collection

| Source | Qualifying articles |
| --- | --- |
| BBC News | 18 |
| The Guardian | 29 |
| NPR | 6 |
| Total | 53 |

Two collection runs succeeded. The database contained 53 distinct URLs after the second run. All stored publication timestamps were within 24 hours of their first fetch. A sample article URL from each publisher returned HTTP 200 to a HEAD request.

## Verification

All 13 automated tests passed. News tests cover the 24-hour boundary, future and invalid dates, URL normalization, deduplication, database persistence and failed feeds.

## Commands

From the project directory, run

~~~powershell
npm run news:collect
npm run news:list
npm test
~~~

The database is `data/news.sqlite`. Collection stores titles, direct publisher URLs, publication timestamps and feed provenance. Full article bodies are not downloaded or stored. The list command returns articles in the current rolling 24-hour window.

## Limitations

Coverage depends on what each feed publishes. Repeated runs retain historical records and update existing URLs. Feed failures are logged and cause a nonzero exit status, while other feeds continue.
