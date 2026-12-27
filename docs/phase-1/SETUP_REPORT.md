# Phase 1 — Development setup report

## Result

The local project is initialized in the workspace directory `ai-codebase-documenter`. Dependencies are installed, the SQLite database is initialized, and the CLI generates a sample onboarding guide and inventory.

## Installed dependencies

| Package | Version |
| --- | --- |
| web-tree-sitter | 0.27.3 |
| tree-sitter-javascript | 0.25.0 |
| tree-sitter-python | 0.25.0 |
| openai | 7.82.1 |

Node.js 24 provides the test runner and SQLite interface. No database server is needed. Native Tree-sitter installation failed because Python was unavailable to the build tool. The WebAssembly grammars loaded successfully and are used in the project. The project disables npm install scripts for this setup.

## Database

The local file `data/agent.sqlite` contains four tables

- `runs` records repository runs.
- `files` records relative paths and line counts.
- `symbols` records extracted declaration names.
- `imports` records import specifiers.

The sample run stored 1 run, 4 files, 3 symbols and 2 imports. Each run is saved in a transaction.

## Verification

| Check | Result |
| --- | --- |
| Clean dependency installation with `npm ci` | Passed |
| JavaScript grammar loading and extraction | Passed |
| Python grammar loading and extraction | Passed |
| SQLite persistence and transaction rollback | Passed |
| CLI sample generation and database recording | Passed |
| Invalid repository handling | Passed |
| Missing AI key handling | Passed |
| Full automated test suite | 9 passed, 0 failed |

An offline clean install could not use the local npm cache. The normal clean install succeeded. A live AI request was not made because no API key was supplied.

## Run the project

From the workspace, open PowerShell in `ai-codebase-documenter`, then run

~~~powershell
npm test
node codebase-agent.mjs fixtures/sample-app --output generated/sample-app --database data/agent.sqlite
~~~

The sample guide is in `generated/sample-app/ONBOARDING.md`.

## Remaining work

Source ranges, resolved dependency relationships, separate architecture and module guides, and reference validation are planned for later phases. Select representative repositories and review the Phase 1 scope before extending the implementation.
