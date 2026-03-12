# Guide: Context and Problem Statement

## Purpose
This section anchors the ADR to the PRD feature. It explains what architectural decision is needed and why.

## Questions to Ask

1. **Primary question**: "Looking at feature {feature_id} ({feature_name}), what specific technical/architectural decision needs to be made before implementation?"

2. **Follow-up if unclear**: "What constraints or requirements from the PRD make this decision non-trivial?"

## What Good Looks Like

- References the specific PRD feature ID and name
- Clearly states what decision is needed (not the solution)
- Explains why this can't be deferred to implementation time
- Is scoped to ONE decision (split if multiple decisions are needed)

## Common Pitfalls

- Too vague: "We need to decide the architecture" -> Too broad, narrow it down
- Solution-first: "We should use PostgreSQL" -> This belongs in Decision Outcome, not Context
- Missing PRD link: Always reference the feature ID
