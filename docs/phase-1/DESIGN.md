# Technical design

## Proposed flow

~~~text
Local repository
    → Scanner
    → Language parsers
    → Structured index
    → Documentation generators and optional AI summaries
    → Reference validation
    → Markdown and JSON output
~~~

## Components

| Component | Responsibility |
| --- | --- |
| CLI | Read arguments, report progress and coordinate the run. |
| Scanner | Enumerate supported files, apply exclusions and enforce processing limits. |
| Parsers | Extract declarations, imports and source locations for JavaScript and Python. |
| Indexer | Store relative file paths, symbols, source locations and relationships in JSON. |
| Generator | Produce overview, architecture, module and onboarding drafts from indexed evidence. |
| AI adapter | Optionally summarize selected context through a configured model provider. |
| Validator | Check file references, flag missing evidence and produce review warnings. |
| Exporter | Write generated files to the selected destination. |

## Index record example

~~~json
{
  "path": "src/orders.js",
  "language": "javascript",
  "symbols": [{ "name": "createOrder", "line": 12 }],
  "imports": ["./orderStore.js"]
}
~~~

This is a proposed schema. The starter currently records paths, line counts, declaration names and imports without source locations.

## Technology decisions

- Use Node.js for the CLI and filesystem operations, building on the existing starter.
- Use language-aware parsers for reliable syntax extraction. Evaluate Tree-sitter against representative fixtures before choosing bindings.
- Use JSON for the initial index and Markdown for deliverables.
- Keep the AI adapter separate so deterministic generation works without network access.
- Use the Node.js test runner for fixtures and end-to-end CLI checks.

## Evidence and review

Each generated claim should point to a file or symbol where feasible. Derive setup commands from manifests or existing documentation and flag conflicting or missing instructions. Validate references before export and leave uncertain claims for reviewer confirmation.

## Implementation gap

The existing starter scans files, extracts heuristic declarations and imports, emits an onboarding guide and inventory, and offers an optional AI overview. Syntax-aware parsing, source locations, separate architecture and module guides, and reference validation remain planned.
