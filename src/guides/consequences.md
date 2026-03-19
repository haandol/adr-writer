# Guide: Consequences

## Purpose

Honestly document the trade-offs accepted. This helps future readers understand what was gained and what was knowingly sacrificed.

## Questions to Ask

1. **Primary question**: "What are the benefits of this decision, and what trade-offs or risks do we accept?"

2. **Follow-up**: "Are there any implications for other parts of the system or future decisions?"

## What Good Looks Like

- At least 1 "Good" and 1 "Bad" consequence (every decision has trade-offs)
- Consequences are concrete and specific
- Format: "Good, because {consequence}" / "Bad, because {consequence}"
- Mentions impact on other features or future decisions if applicable

## What NOT to Include

- Operational runbooks or deployment steps — those belong in code/docs
- Implementation complexity details — the coding agent will deal with those

## Common Pitfalls

- All positive: Every decision has downsides — be honest
- Too abstract: "Bad, because it's complex" -> Specify what the actual trade-off is
- Missing cross-cutting impact: Consider how this decision affects other parts of the system
