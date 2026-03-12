# Guide: Confirmation

## Purpose
Define how the team will verify that the implementation actually follows this decision. This closes the loop between decision and code.

## Questions to Ask

1. **Primary question**: "How will we verify during code review or testing that this decision was implemented correctly?"

## What Good Looks Like

- Concrete, verifiable checks (not vague aspirations)
- Can include: required tests, architecture tests, code review checklist items, observability checks
- Mentions rollback signals if the decision proves wrong

## Common Pitfalls

- Too vague: "We'll check in code review" -> Specify what reviewers should look for
- Missing tests: If the decision can be verified by a test, say which test
- No rollback criteria: What signals would tell us this decision was wrong?
