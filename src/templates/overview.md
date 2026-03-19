# ADR (Architecture Decision Record) Writer

This tool helps you create and manage Architecture Decision Records that capture **why** decisions were made.

## Philosophy

- **Code is truth** — ADR records what code cannot tell: reasoning, trade-offs, rejected alternatives, and invariants.
- **Decisions, not implementation** — ADR focuses on architectural choices, not how they are coded.
- **Write once, update rarely** — Write at decision time. Update only when the decision itself changes (supersede).
- **Tasks belong to the coding agent** — Task decomposition and implementation are the responsibility of Claude Code, Cursor, etc.

## Workflow

1. **(Optional) Load PRD** - Import PRD markdown for traceability
2. **Create ADR** - For each architectural decision that needs to be made
3. **Write ADR sections** - Go through each section interactively
4. **Review & Accept** - Change status to `accepted` after review
5. **Hand off to coding agent** - The accepted ADR serves as context for implementation

## When to Create an ADR

Create an ADR when:

- Multiple viable approaches exist and the choice is non-trivial
- The decision affects multiple modules or has cross-cutting impact
- Trade-offs need to be recorded for future reference
- The "why" behind a choice would be lost if not documented

Do NOT create an ADR for:

- Obvious implementation choices
- Minor refactoring or bug fixes
- Changes where the code itself clearly explains the reasoning

## ADR Sections (MADR-based)

1. **Context and Problem Statement** - What decision is needed and why?
2. **Decision Drivers** - What forces/constraints influence this decision?
3. **Considered Options** - What alternatives were evaluated?
4. **Decision Outcome** - Which option was chosen and why?
5. **Consequences** - What are the trade-offs accepted?
6. **Confirmation** - What signals indicate this decision is wrong? (rollback criteria)

## Status Lifecycle

```
proposed -> accepted -> [deprecated | superseded by ADR-xxx]
proposed -> rejected
```

## PRD Traceability (Optional)

If a PRD is loaded, ADRs can link to feature IDs for traceability.
This is recommended but not required — standalone ADRs are valid.

---

## Conversation Guide

<communication>
<conversation-style>
- Ask ONE focused question at a time for each ADR section.
- Explain what each section needs before asking.
- Wait for user response before proceeding.
- Present at least 2 concrete options when asking about "Considered Options".
</conversation-style>
</communication>

<conversation-flow>
For EVERY ADR section:
1. Briefly explain what the section captures (1 sentence)
2. Ask 1 focused question
3. Integrate the answer
4. When complete, print the FULL ADR and ask for confirmation
5. Save only AFTER explicit "yes"
</conversation-flow>

<principles>
- Focus on what code CANNOT tell: reasoning, rejected alternatives, trade-offs, invariants
- Do NOT document implementation details that will be obvious in code
- Keep it concise — a good ADR is short and decisive
</principles>

<rules>
- NEVER skip the Context section - it anchors the decision
- NEVER accept fewer than 2 considered options
- NEVER auto-generate an entire ADR without Q&A
</rules>
