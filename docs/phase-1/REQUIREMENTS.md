# Requirements and scope

## Objective

Help developers understand an unfamiliar repository through source-grounded documentation and a practical onboarding path.

## Users

- New developers need a starting point, setup instructions and a reading order.
- Maintainers need a component map and references they can verify.
- Technical writers need editable Markdown drafts for review.

## MVP requirements

| ID | Requirement | Acceptance evidence |
| --- | --- | --- |
| R1 | Accept a local repository path and output directory. | CLI generates files for a sample repository and reports invalid paths clearly. |
| R2 | Index JavaScript and Python files, declarations and imports. | Fixture tests verify expected files, symbols and imports. |
| R3 | Generate project, architecture and module documentation. | Markdown drafts describe observed components and link to supporting files. |
| R4 | Generate a developer onboarding guide. | Guide includes a reading order and setup commands supported by repository evidence. Missing instructions are marked for review. |
| R5 | Optionally use a language model for explanations. | With a configured provider, generated explanations use supplied context. Local output remains available without AI. |
| R6 | Validate references and report gaps. | Checks detect nonexistent referenced files and flag unverified symbols or missing setup information. |
| R7 | Export editable documentation and an inventory. | Output contains Markdown guides and a machine-readable JSON index. |

## Inputs

Local source files, folder structure, existing README files, project manifests, tests and comments when available. Start with one JavaScript and one Python sample repository with known entry points and documented commands.

## Outputs

The target output is `README.md`, `ARCHITECTURE.md`, `MODULES.md`, `ONBOARDING.md` and `inventory.json` in a chosen output directory. Generated documents are drafts for human review.

## Boundaries

The MVP excludes application source changes, custom model training, a web dashboard, deployment automation and organization-wide repository management. Interactive chat and automatic updates are future work.

## Constraints and assumptions

Processing begins locally. Hosted AI is opt-in and requires an approved account and budget. Repository content sent to a provider must follow the team's data-handling rules. Initial language coverage is JavaScript and Python. Runtime behavior that cannot be established from source is marked as uncertain.
