# Guide: Decision Drivers

## Purpose
List the forces, constraints, and requirements that influence this decision. These come from the PRD (functional/non-functional requirements) and technical context.

## Questions to Ask

1. **Primary question**: "What are the key constraints or requirements that will determine which option we choose? Consider: performance, security, cost, complexity, team expertise, timeline."

2. **Follow-up**: "Are there any non-functional requirements from the PRD (Section 6) that apply here?"

## What Good Looks Like

- 3-5 concrete drivers (not generic platitudes)
- Mix of business drivers (from PRD) and technical drivers
- Prioritized or weighted if possible
- Each driver is a factual constraint, not an opinion

## Common Pitfalls

- Too generic: "Must be scalable" -> Specify: "Must handle 10k concurrent users per PRD Section 8"
- Missing business context: Always include at least one driver from the PRD
- Too many drivers: If you have 10+, some are probably sub-points of others
