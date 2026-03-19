# Guide: Decision Outcome

## Purpose

State which option was chosen and the primary reason why. This is the most-read section of an ADR.

## Questions to Ask

1. **Primary question**: "Which option do you recommend, and what is the single strongest reason for choosing it over the alternatives?"

2. **Follow-up**: "Is there anything that makes this the clear winner among the decision drivers?"

## What Good Looks Like

- Format: Chosen option: "{Option X}", because {1-2 sentence justification}
- Justification references decision drivers
- Clear and direct — a reader should understand the decision in 10 seconds

## What NOT to Include

- Implementation plan or task breakdown — that's the coding agent's job
- Detailed technical specifications — code is the truth for those

## Common Pitfalls

- Wishy-washy: "We kind of prefer Option A" -> Be definitive
- No justification: "We chose Option A" -> Always say why
- Justification doesn't match drivers: If "cost" wasn't a driver, don't justify by cost
