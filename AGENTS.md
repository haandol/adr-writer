# AGENTS.md

ADR Writer — Interactive ADR (Architecture Decision Record) writing tool based on MCP server. Published as `adr-writer` on npm.

**Tech Stack**: TypeScript 5.9+, Node.js >= 20, pnpm, MCP SDK (`@modelcontextprotocol/sdk`), Zod

## Commands

```bash
pnpm install          # Install dependencies
pnpm build            # Compile TypeScript + copy templates & guides to dist/
pnpm dev              # Run with tsx in watch mode (development)
pnpm start            # Run built version (node dist/index.js)
pnpm lint             # Run ESLint on src/
pnpm lint:fix         # Run ESLint with auto-fix
pnpm format           # Format all files with Prettier
pnpm format:check     # Check formatting without writing
```

Build runs `tsc && cp -r src/templates dist/ && cp -r src/guides dist/` to copy static assets (MD templates, MD guides) into `dist/`. Required because the server reads them at runtime via `fs.readFileSync`.

No test framework configured.

## Repository Structure

```
src/
├── index.ts              # MCP server entry point + tool registration
├── constants.ts          # Section titles, status types, file paths
├── tools/
│   ├── templates/        # Template tools (controller + service)
│   └── documents/        # Document tools (controller + service)
├── guides/               # Section conversation guides (context, decision_drivers, etc.)
└── templates/            # ADR templates (overview.md, adr-template.md)
```

## Architecture

**MCP Server** (`src/index.ts`) — Entry point. Creates `McpServer` instance, registers all tools with Zod schemas, connects via `StdioServerTransport`. Tool handlers are thin wrappers that delegate to controllers.

**Controller/Service pattern** — Separates domain-specific controllers (MCP interface) from services (business logic):

- `src/tools/templates/` — Read-only access to ADR templates and conversation guides
- `src/tools/documents/` — Document CRUD (init, save, read, update status, list) with state management

**Constants** (`src/constants.ts`) — Centralized section metadata: titles, status types, `__dirname`-based filesystem paths.

**Static assets** (read from filesystem at runtime):

- `src/templates/overview.md` — ADR workflow overview
- `src/templates/adr-template.md` — MADR-based ADR template
- `src/guides/*.md` — Per-section conversation guides (context, decision_drivers, considered_options, decision_outcome, consequences, confirmation)

**Document format** — Stored as `.md` files with YAML frontmatter (id, title, status, date, prd linkage) and `## Section` headings. ADR directory defaults to `docs/adr/` relative to working directory.

**DocumentService state** — `adrDir` and `prdContent` held in memory. ADR output directory controlled by `ADR_OUTPUT_DIR` env var.

## Conventions

- TypeScript strict mode, ES modules (`"type": "module"`)
- Node.js >= 20
- pnpm as package manager
- Conventional Commits (details: CONTRIBUTING.md)
- Scopes: `server`, `templates`, `documents`, `guides`, `deps`
- Branch naming: `<type>/<short-description>` (e.g., `feat/section-validation`)

## Definition of Done

Verify before completing any task:

1. `pnpm build` succeeds
2. `pnpm lint` passes
3. `pnpm format:check` passes
4. Related docs (README, AGENTS.md, CONTRIBUTING.md) are up to date

## Do-Not Rules

- Do not auto-generate content in `src/templates/` or `src/guides/` — manually curated
- Do not modify `dist/` directly — always generate via `pnpm build`
- Do not bypass git hooks with `--no-verify`
- Do not delete or modify tests to make them pass — fix the code instead

## References

- [CONTRIBUTING.md](./CONTRIBUTING.md) — Commit messages, branching, code style, PR rules
