# Delivery plan

## Indicative schedule

| Phase | Duration | Deliverable |
| --- | --- | --- |
| 1. Planning and design | 1 week | Reviewed requirements, design and sample selection |
| 2. Repository analysis | 2 weeks | Scanner, parsers and structured index |
| 3. AI integration | 2 weeks | Optional model adapter and evidence-based summaries |
| 4. Documentation generation | 1 week | Markdown guides and reference checks |
| 5. Testing and validation | 1 week | Fixture tests and developer review |
| 6. Final documentation | 1 week | Usage guide, examples and handover |

The eight-week estimate assumes one developer working consistently on the MVP. Timing depends on repository complexity and parser integration.

## Phase 1 checklist

- [x] Draft objective, users and scope.
- [x] Draft functional requirements and acceptance criteria.
- [x] Record architecture and proposed data shape.
- [x] Outline delivery milestones and risks.
- [ ] Select JavaScript and Python sample repositories.
- [ ] Review scope and confirm implementation priorities.
- [ ] Confirm AI provider access and data-handling expectations if AI is needed.

## Phase 2 entry

Use the agreed sample repositories to record expected files, symbols, imports and setup commands. Implement the scanner and parser fixtures first, then compare the index against those expectations.

## Risks

| Risk | Response |
| --- | --- |
| Generated explanations are inaccurate | Require evidence references and reviewer checks. |
| Repository syntax varies | Start with two languages and expand fixture coverage. |
| Large repositories exceed processing limits | Bound the scan and report omissions. |
| Hosted AI costs or data restrictions | Keep local generation available and make AI opt-in. |
| Setup instructions are incomplete | Mark unknown commands and request maintainer review. |

## Review record

Status is draft. Record the reviewer, review date and agreed changes here when review occurs.
