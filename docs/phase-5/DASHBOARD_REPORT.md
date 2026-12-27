# Phase 5 — Dashboard report

The local dashboard displays recent news links, the latest saved briefing and pipeline run history from SQLite.

## Verification

- 20 automated tests passed.
- The dashboard returned HTTP 200 in a local smoke test.
- The article and pipeline history sections appeared in the response.

## Run

From the project directory, run `npm run dashboard` and open http://127.0.0.1:3000. Run `npm run pipeline` to refresh the data.

The dashboard requires no paid API. It runs while the terminal process is open.
