# AI Codebase Documenter

Local Node.js CLI for generating an onboarding guide and a repository inventory. The CLI records each run in SQLite. JavaScript and Python use Tree-sitter WebAssembly grammars. Other supported source languages use lightweight matching.

## Setup

Requires Node.js 24 or later. From this directory, run

~~~powershell
npm ci
npm run db:init
npm test
~~~

## News collection

The project also includes an RSS news collector. Run `npm run news:collect` to store articles from the last 24 hours, and `npm run news:list` to view them. See [News collection](NEWS_COLLECTION.md) for details.

The project uses WebAssembly grammar files shipped in the language packages. The project .npmrc disables install scripts because native grammar builds are unnecessary for this approach.

## Generate a guide

~~~powershell
node codebase-agent.mjs fixtures/sample-app --output generated/sample-app --database data/agent.sqlite
~~~

The output directory receives `ONBOARDING.md` and `inventory.json`. The SQLite database stores runs, files, symbols and imports. Without `--database`, the database is written to `agent.sqlite` inside the output directory. Existing Markdown and JSON output files are overwritten on each run.

For another repository, replace `fixtures/sample-app` with its local path. Use `--limit N` to set the maximum indexed file count.

## Optional AI summary

Set `OPENAI_API_KEY` in the terminal environment and add `--ai` to the command. The CLI sends file metadata to the OpenAI Responses API. Review the inventory before enabling this option. API calls may incur charges. Use `--model MODEL` to choose a compatible model.

## Project layout

| Path | Purpose |
| --- | --- |
| `codebase-agent.mjs` | CLI, scan orchestration and Markdown rendering |
| `src/parser.mjs` | JavaScript and Python syntax-tree extraction |
| `src/database.mjs` | SQLite schema and transactional persistence |
| `src/init-db.mjs` | Database initialization command |
| `src/*.test.mjs` | Parser, database and CLI tests |
| `fixtures/sample-app/` | Local sample repository |
| `data/agent.sqlite` | Initialized local database |
| `generated/sample-app/` | Example generated documents |

## Current limits

The scanner bounds file count and file size. The index currently records names and imports without source ranges. Separate architecture and module guides, reference validation and richer onboarding instructions remain planned. Live AI calls require a configured API account and were not tested during setup.
