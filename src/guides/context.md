# Guide: Context and Problem Statement

## Purpose

This section explains what architectural decision is needed and why. It frames the problem — not the solution.

## Questions to Ask

1. **Primary question**: "What specific technical/architectural decision needs to be made? What makes this decision non-trivial?"

2. **Follow-up if unclear**: "What constraints or requirements make multiple approaches viable?"

## What Good Looks Like

- Clearly states what decision is needed (not the solution)
- Explains why this can't be deferred to implementation time
- Is scoped to ONE decision (split if multiple decisions are needed)
- References PRD feature if linked

## What NOT to Include

- Implementation details (those belong in code)
- The chosen solution (that belongs in Decision Outcome)
- Vague statements like "We need to decide the architecture"

## Common Pitfalls

- Too vague: "We need to decide the architecture" -> Narrow it down to a specific decision
- Solution-first: "We should use PostgreSQL" -> This belongs in Decision Outcome, not Context
- Too broad: Multiple decisions bundled -> Split into separate ADRs
