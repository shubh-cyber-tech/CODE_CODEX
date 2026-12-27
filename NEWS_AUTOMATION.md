# Phase 4 — News automation

From the project directory, run

~~~powershell
npm run pipeline
npm test
~~~

The pipeline collects the feeds, generates a briefing and records the result in the `pipeline_runs` table in `data/news.sqlite`. The briefing is written to `generated/NEWS_BRIEFING.md`.

## Repeat while the terminal is open

~~~powershell
npm run pipeline -- --repeat --minutes 60
~~~

Press Ctrl+C to stop. The interval starts after each run finishes. Restarting the terminal process starts a new run.

## Optional AI

~~~powershell
npm run pipeline -- --ai
~~~

AI requires `OPENAI_API_KEY`. If the AI request fails, the pipeline generates a local briefing and records a warning. If all feeds fail, the pipeline records failure and leaves the previous briefing in place.

## Project folder

If npm reports that it cannot find package.json, change to the project directory first

~~~powershell
cd "C:\Users\bhard\Documents\Codex\2026-12-27\ai-codebase-documenter-onboarding-agent\ai-codebase-documenter"
npm test
~~~

## Status

The one-shot pipeline was verified against live feeds. The recurring mode runs while its process is open. No Windows scheduled task has been registered.
