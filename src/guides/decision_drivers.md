# Guide: Decision Drivers

## Purpose

List the forces, constraints, and requirements that influence this decision. These are the criteria by which options will be evaluated.

## Questions to Ask

1. **Primary question**: "What are the key constraints or requirements that will determine which option we choose? Consider: performance, security, cost, complexity, team expertise, timeline."

2. **Follow-up**: "Are there any non-functional requirements that apply here?"

## What Good Looks Like

- 3-5 concrete drivers (not generic platitudes)
- Mix of business and technical drivers
- Each driver is a factual constraint, not an opinion
- Drivers that actually differentiate between options

## What NOT to Include

- Generic quality attributes ("must be maintainable") unless they specifically differentiate options
- Implementation preferences disguised as constraints

## Common Pitfalls

- Too generic: "Must be scalable" -> Specify: "Must handle 10k concurrent users"
- Too many drivers: If you have 10+, some are probably sub-points of others
- Drivers that don't differentiate: If all options satisfy a driver equally, it's not useful
