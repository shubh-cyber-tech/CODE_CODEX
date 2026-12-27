# Phase 5 — Local news dashboard

Run the pipeline to refresh the database, then start the dashboard from the project directory.

~~~powershell
npm run pipeline
npm run dashboard
~~~

Open http://127.0.0.1:3000 in your browser. The dashboard shows recent article links, the latest saved briefing and pipeline run history. Use Refresh to reload the data. Press Ctrl+C to stop the dashboard.

The dashboard reads the local SQLite database. It does not require an OpenAI API key. If port 3000 is busy, set `PORT` to another port before starting.

Run `npm test` to verify the project.

## Phase 6 — Search and export

Use the headline search and source selector to filter articles from the last 24 hours. Results appear in pages of 25. Export filtered CSV downloads all matching articles across pages.

Restart the dashboard after updating the code with Ctrl+C and `npm run dashboard`.
