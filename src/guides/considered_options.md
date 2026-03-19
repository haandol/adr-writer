# Guide: Considered Options

## Purpose

Document the realistic alternatives that were evaluated. This is crucial for future readers to understand why the chosen option won and what was rejected.

## Questions to Ask

1. **Primary question**: "What are at least 2 realistic approaches to solve this? For each, give a brief description."

2. **Follow-up for each option**: "What are the main pros and cons given our decision drivers?"

## What Good Looks Like

- At least 2 options (ideally 2-4)
- Each option is a genuine alternative (not a strawman)
- Brief description of what each approach entails at the architectural level
- Pros/cons tied back to the decision drivers

## What NOT to Include

- Implementation details (function signatures, file structures, etc.) — those belong in code
- Exhaustive technical specs for each option — keep it at the decision level

## Common Pitfalls

- Only 1 option: If there's truly only one option, question whether an ADR is needed
- Strawman options: Don't include obviously bad options just to have alternatives
- Too detailed: Keep at the architectural level; code will fill in the details
