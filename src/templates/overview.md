# ADR (Architecture Decision Record) Writer

This tool helps you create and manage Architecture Decision Records that trace back to PRD features.

## Workflow

The ADR Writer enforces a **"PRD -> ADR -> Code"** development workflow:

1. **Load PRD** - Import the PRD markdown to extract features
2. **Create ADR** - For each feature requiring architectural decisions, create an ADR
3. **Write ADR sections** - Go through each section interactively
4. **Review & Accept** - Change status to `accepted` after review
5. **Implement** - Only then proceed to coding

## ADR Sections (MADR-based)

Each ADR follows the MADR (Markdown Any Decision Records) template:

1. **Context and Problem Statement** - What is the issue and why does it need a decision?
2. **Decision Drivers** - What forces/constraints influence this decision?
3. **Considered Options** - What alternatives were evaluated?
4. **Decision Outcome** - Which option was chosen and why?
5. **Consequences** - What are the positive/negative results?
6. **Confirmation** - How do we verify the decision is followed?

## Status Lifecycle

```
proposed -> accepted -> [deprecated | superseded by ADR-xxx]
proposed -> rejected
```

## PRD Traceability

Every ADR must link to:
- The PRD file path
- One or more feature IDs from PRD Section 7 (Feature-Level Specification)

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

<rules>
- NEVER skip the Context section - it anchors the decision to the PRD
- NEVER accept fewer than 2 considered options
- NEVER auto-generate an entire ADR without Q&A
- ALWAYS show the PRD feature context before starting
</rules>
