# Guide: Confirmation

## Purpose

Define the signals that would indicate this decision is wrong (rollback criteria) and the invariants that must hold for the decision to remain valid.

## Questions to Ask

1. **Primary question**: "What signals would tell us this decision was wrong and needs to be revisited?"

2. **Follow-up**: "What invariants or assumptions must remain true for this decision to stay valid?"

## What Good Looks Like

- Concrete rollback criteria (not vague aspirations)
- Invariants that, if violated, would invalidate the decision
- Observable signals, not feelings

## What NOT to Include

- Test cases or code review checklists — those live in the codebase
- Implementation verification steps — the coding agent handles that

## Common Pitfalls

- Too vague: "We'll check in code review" -> Specify what signals indicate failure
- Confusing verification with rollback: This section is about "when to reconsider", not "how to verify implementation"
- No rollback criteria: Every decision can turn out to be wrong — define what that looks like
