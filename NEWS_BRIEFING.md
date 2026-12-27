# Phase 3 — News briefings

Generate a Markdown briefing from stored articles published in the previous 24 hours.

~~~powershell
npm run news:collect
npm run news:brief
~~~

The local mode groups headlines by source and includes direct article links. The output is `generated/NEWS_BRIEFING.md`. Each run is also saved in the `news_briefings` table in `data/news.sqlite`.

## Optional AI briefing

Set `OPENAI_API_KEY` in the terminal environment and run

~~~powershell
npm run news:brief -- --ai
~~~

AI mode sends headline text, source names and temporary article IDs to OpenAI for topic grouping and short summaries. It validates returned IDs against the selected articles. The model defaults to `gpt-4o-mini` and can be changed with `OPENAI_MODEL`. API usage may incur charges. Review summaries against the linked articles before sharing.

The briefing selects up to 100 recent articles. Summaries use headlines only, so they cannot establish details absent from those headlines. Live AI requests require a configured API key.

## Verification

Run `npm test` for automated tests. The AI adapter is tested with a simulated response. The local briefing was generated against the populated news database.
