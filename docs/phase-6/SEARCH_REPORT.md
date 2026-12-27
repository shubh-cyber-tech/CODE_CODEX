# Phase 6 — Dashboard search and export

The dashboard now supports headline search, source filtering, pagination and CSV export of matching articles from the last 24 hours.

## Verification

- 22 automated tests passed.
- Local HTTP checks returned 200 for the filtered dashboard and CSV export.

## Use

Restart the dashboard with `npm run dashboard` from the project directory. Open http://127.0.0.1:3000 and use the filter controls.

CSV export includes all matching results across pages. No API key is required.
