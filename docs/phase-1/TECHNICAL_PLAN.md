# Technical plan — AI Codebase Documenter & Onboarding Agent

## 1. Architecture decision and feasibility

Build a local-first, modular Node.js CLI. It scans a local repository, extracts syntax-aware metadata, generates editable Markdown and optionally asks a hosted language model to explain selected modules. Human reviewers approve the drafts. Use JSON storage for the MVP. Introduce a database or a web service only when usage justifies it.

**Feasibility on this laptop** is good for the proposed local MVP. Hosted AI performs model inference remotely. Large repositories and local model inference are outside the initial capacity estimate.

## 2. Laptop compatibility check

Observed in the current Windows environment on 27 December 2026.

| Item | Observed | Assessment |
| --- | --- | --- |
| OS / architecture | Windows, x64, build 26300 reported by Node | Suitable for Node CLI |
| CPU | Intel Core i5-11300H, 8 logical processors reported | Suitable for initial parsing and tests |
| RAM | 15.8 GiB total, 4.6 GiB free at check time | Suitable for bounded scans; close other heavy apps for larger runs |
| C: free disk | 75,573,088,256 bytes, about 70.4 GiB | Ample for the MVP and sample repositories |
| Node.js | v24.21.0 | Installed and working |
| npm | 11.19.0 | Installed and working |
| Git | 2.56.0.windows.2 | Installed and working |
| VS Code | 1.147.0, x64 | Installed and working |
| Python | Windows app alias failed to launch | Optional for this design |
| Docker / PostgreSQL | No commands found on PATH | Not required for MVP |
| AI API access | Not tested | Needed only for hosted AI summaries |

The OS hardware queries via CIM were unavailable. CPU, memory and OS details came from Node's OS module and describe the environment visible to this session. Available memory and disk can change. Native parser installation has not yet been tested on this laptop.

## 3. Installation checklist

### Already available

Node.js 24 LTS, npm, Git and VS Code. Keep Node 24 on its supported LTS line and pin package versions after the parser compatibility test.

### Install in the project when implementation begins

| Package / tool | Purpose | When |
| --- | --- | --- |
| Tree-sitter Node binding and JavaScript/Python grammars | Syntax-aware extraction | Phase 2 compatibility spike |
| OpenAI JavaScript SDK | Optional hosted explanations | Phase 3 |
| Node built-in test runner | Unit and CLI tests | Phase 2, included with Node |
| Markdown editor / VS Code | Review generated guides | Available now |

Example PowerShell commands for a new project directory, once package versions have been selected and tested.

~~~powershell
node --version
npm --version
git --version
code --version
npm init -y
npm pkg set type=module
npm install tree-sitter tree-sitter-javascript tree-sitter-python
npm install openai
node --test
~~~

The package installation commands are a proposed setup, and were not executed during this check. Verify package compatibility on Windows x64 and Node 24 first. If native bindings fail, evaluate compatible WebAssembly grammars with web-tree-sitter. A native build may require additional compiler tools. Install those only if the chosen package requires a build.

Python, PostgreSQL, Docker, a GPU and an embedding service are unnecessary for the initial CLI. Add them only for a defined future requirement.

## 4. Technology stack

| Layer | MVP choice | Rationale |
| --- | --- | --- |
| Runtime | Node.js 24 LTS, JavaScript ES modules | Reuses the starter and runs on the installed runtime |
| CLI | Node process arguments and filesystem APIs | Small dependency footprint |
| Parsing | Tree-sitter with JavaScript and Python grammars | Extracts syntax nodes and source positions |
| Storage | JSON inventory and generated Markdown on disk | Easy inspection and no database service |
| AI | Optional OpenAI Responses API via official JavaScript SDK | Summarizes selected evidence; model configurable |
| Validation | Local reference and schema checks | Deterministic checks before export |
| Testing | node:test and assert | Included in Node |
| Diagrams | Mermaid text in Markdown | Editable component diagrams |
| Version control | Git | Track implementation and review drafts |
| Editor | VS Code | Available locally |

Use a configurable model identifier selected from the models available to the API account. API billing is separate from ChatGPT access. Estimate spend from measured input and output tokens and the provider's current rates. No paid API is required for local generation.

## 5. Logical architecture

~~~text
CLI
  → Repository scanner
  → Language parser adapters
  → Code index builder
  → Evidence selection
  → Deterministic generators ─────────┐
  → Optional AI explanation adapter ───┤
                                      → Reference validator
                                      → Markdown / JSON exporter
~~~

Keep all components in one process. The CLI orchestrates them through explicit function interfaces. No queue, microservices or HTTP server are necessary for the MVP.

### Component contracts

| Component | Input | Output |
| --- | --- | --- |
| Scanner | Repository path, limits | Relative file paths and warnings |
| Parser | File path, source text, language | Symbols, imports, source ranges and parse warnings |
| Indexer | Parsed files | Versioned JSON index and resolved local relationships |
| Evidence selector | Index and requested module | Bounded context with source references |
| Generator | Index, optional AI result | Draft document sections |
| AI adapter | Selected context, model configuration | Explanation or a recorded failure |
| Validator | Drafts and index | Reference errors and review warnings |
| Exporter | Validated drafts and destination | Markdown files, index and report |

### Proposed index record

~~~json
{
  "schemaVersion": 1,
  "path": "src/orders.js",
  "language": "javascript",
  "symbols": [
    { "name": "createOrder", "kind": "function", "startLine": 12, "endLine": 28 }
  ],
  "imports": [
    { "specifier": "./orderStore.js", "resolvedPath": "src/orderStore.js" }
  ]
}
~~~

Use one-based line numbers for documentation. Preserve unresolved imports with a null resolved path. Treat dynamic imports and framework-specific behavior as uncertain when the parser cannot resolve them.

## 6. Database and storage plan

### MVP

No database installation. Write `inventory.json`, `README.md`, `ARCHITECTURE.md`, `MODULES.md`, `ONBOARDING.md` and a validation report into the chosen output directory. Keep generated files separate from the application source by default.

For incremental processing, add a local JSON cache keyed by file content hash and parser version when repeated full scans become slow. Invalidate entries when parsing rules change.

### Later database options

| Trigger | Option | Data |
| --- | --- | --- |
| Frequent local runs need indexed history | SQLite | Runs, files, symbols, relationships |
| Multiple users need shared history | PostgreSQL | Repositories, runs, files, symbols, documents |
| Codebase chat needs semantic retrieval | PostgreSQL with pgvector | Chunks and embeddings alongside source references |

Introduce a storage interface when adding a database. Avoid a database dependency in the first release.

## 7. APIs and integrations

### Local CLI

~~~powershell
node codebase-agent.mjs C:\projects\sample-app --output C:\projects\sample-docs
node codebase-agent.mjs C:\projects\sample-app --output C:\projects\sample-docs --ai
~~~

These commands run the existing starter. Planned CLI improvements include a language selection option, explicit validation reports and reproducible run summaries.

### Hosted AI

Use the OpenAI Responses API in the next implementation. The existing starter uses Chat Completions. The adapter accepts selected module evidence and returns a structured explanation with file references and uncertainty notes. Validate the response against a schema and check references against the index. Handle incomplete responses and API errors. Preserve local draft generation if AI is unavailable.

Keep provider selection and model configurable. Enable hosted calls explicitly, review what repository context may be sent, and record token usage and estimated cost per run. Use bounded retries for transient failures and respect the run budget.

### Other integrations

Git is optional for identifying revisions and later detecting changed files. No Git hosting API is needed for local scanning. A web API and dashboard can be designed after the CLI is validated.

## 8. Documentation generation

1. Read project manifests and existing guides to identify project purpose and documented commands.
2. Index source declarations, source ranges and imports.
3. Derive a component map from resolved relationships. Mark inferred relationships as such.
4. Generate module sections using indexed evidence. Use AI only when enabled.
5. Create a learning path from documented entry points, modules and tests.
6. Check referenced files and symbols, flag missing setup evidence and export drafts for review.

Keep observed facts separate from interpretations. Never invent setup commands when the repository does not provide them.

## 9. Proposed project layout

~~~text
src/
  cli.js
  scanner/
  parsers/
  indexer/
  generators/
  ai/
  validation/
  export/
tests/
  fixtures/javascript/
  fixtures/python/
  integration/
templates/
docs/
~~~

Refactor the existing single-file starter incrementally. Its current capabilities are file scanning, heuristic declaration extraction, an onboarding guide, JSON inventory and an optional AI overview. The structured parsers and separate guides are planned work.

## 10. Eight-week implementation schedule

| Week | Work | Exit evidence |
| --- | --- | --- |
| 1 | Confirm scope, design, sample repositories and expected outputs | Reviewed requirements and fixture selection |
| 2 | Build scanner and test Tree-sitter on Windows | JavaScript and Python fixtures parse successfully |
| 3 | Build index, source ranges and local import resolution | Index matches expected fixture records |
| 4 | Implement AI adapter and structured response checks | Mocked tests pass; optional live request verified with an approved key |
| 5 | Add bounded context, usage tracking and fallback | Local generation succeeds when AI is unavailable |
| 6 | Generate guides, diagrams and reference reports | All target documents generated from fixtures |
| 7 | Run end-to-end and accuracy evaluation | Reference checks pass and reviewers assess sample guides |
| 8 | Finish usage documentation and handover | Repeatable setup and example outputs reviewed |

The estimate assumes one developer working consistently. Parser compatibility and sample availability are early dependencies. If they take longer, revise the schedule after the week 2 checkpoint.

## 11. Scheduled runs

Automatic scheduling is optional after the manual CLI works. On Windows, Task Scheduler can invoke a small wrapper that runs the CLI at a chosen interval and records the exit code and run log. Define the repository, output location and run frequency explicitly. Avoid overlapping runs and retain the last successful output if a run fails. A hosted scheduler is unnecessary for the MVP.

## 12. Testing and acceptance

- Unit tests cover scanning, parser extraction, import resolution, rendering and reference validation.
- Fixture tests compare indexed symbols and line ranges with known expectations in JavaScript and Python.
- CLI tests cover missing paths, empty repositories, limits and repeated runs.
- Mock AI responses cover valid output, malformed output and request failures.
- A reviewer checks setup commands, module explanations and source references on two sample repositories.
- Acceptance requires all automated tests to pass and all generated file references to resolve. Unverified claims must be flagged for review.

## 13. Immediate actions

1. Select one authorized JavaScript repository and one Python repository.
2. Record expected entry points, imports, symbols and documented setup commands.
3. Run the existing starter on the samples to establish a baseline.
4. Test Tree-sitter package compatibility on this laptop.
5. Implement the scanner and parser contracts, then the index.

## 14. References

- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [Tree-sitter parser documentation](https://tree-sitter.github.io/tree-sitter/using-parsers/)
- [Web Tree-sitter setup and compatibility](https://github.com/tree-sitter/tree-sitter/blob/master/lib/binding_web/README.md)
- [OpenAI developer quickstart](https://developers.openai.com/api/docs/quickstart)
- [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [OpenAI API pricing](https://platform.openai.com/pricing/)
- [Node.js test runner](https://nodejs.org/api/test.html)
- [Microsoft Task Scheduler command reference](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks-create)
- [PostgreSQL Windows installers](https://www.postgresql.org/download/windows/)
