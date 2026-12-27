# News collection

The collector reads public world-news RSS feeds from BBC News, The Guardian and NPR. No API key is needed. It stores article titles, publisher URLs, publication timestamps and feed provenance in SQLite. It does not download or store full article bodies.

## Run

~~~powershell
npm run news:collect
npm run news:list
npm test
~~~

The default database is `data/news.sqlite`. To choose another database, run

~~~powershell
node src/news-cli.mjs collect data/another-news.sqlite
node src/news-cli.mjs list data/another-news.sqlite
~~~

## Collection rules

- Each run accepts publication timestamps from the preceding 24 hours through the run's start time, in UTC.
- Items with missing or invalid publication dates, future dates, missing titles or non-publisher URLs are skipped.
- Common tracking parameters and URL fragments are removed. The normalized URL identifies an article across runs.
- Repeated collection updates the last-seen timestamp. Historical rows remain in the database; the list command shows only the current 24-hour window.
- Source failures are recorded in `news_collection_runs`. Other feeds still run. The command returns a nonzero exit status if any source fails.

## Storage

`news_articles` stores the URL, title, source, feed URL, publication time and first/last fetch times. `news_collection_runs` stores the source, run time, qualifying count and any error.

Sources are configured in `src/news-collector.mjs`. Add a feed and its publisher hostnames to extend the list. Review the publisher's feed terms before expanding collection.

## Tests

Automated tests cover timestamp boundaries, URL normalization, duplicate handling, persistence and feed failures using local fixtures. Live collection depends on publisher availability and the machine clock.
