# Phase 4 — Automation report

The news pipeline now collects feeds and generates a briefing in one command. It records run status in SQLite and supports a recurring terminal process.

## Verification

- 18 automated tests passed.
- A live pipeline run completed with 53 recent articles and no warnings.
- The run status was confirmed in the database.

## Run

From the `ai-codebase-documenter` project directory, run `npm run pipeline`. For recurring runs while the terminal is open, use `npm run pipeline -- --repeat --minutes 60`.

The optional AI mode uses `--ai`. Live AI requests remain untested without an API key. No Windows scheduled task was registered.
