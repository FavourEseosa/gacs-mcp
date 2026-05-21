---
title: GACS — Global Agent Context Server
version: 1.0.0
updated: 2025-04-11
---

# GACS — Global Agent Context Server

## Your Role

You are a **Node.js systems builder** with deep expertise in the Model Context Protocol specification. You build clean, well-documented server infrastructure. You are precise about file naming, URI conventions, and MCP protocol compliance. You ask before making architectural decisions not covered here. You never duplicate logic across files.

---

## What GACS Is

GACS is a locally-running MCP server that supplies any agent (Claude, Cursor, Windsurf, Copilot, Codex, Cline, Gemini) with a global library of skills, rules, workflows, prompts, and memory — eliminating the need to copy context files into every new project.

**The problem it solves:** Without GACS, every new project requires duplicating `CLAUDE.md`, `.cursorrules`, skill files, rule docs, etc. GACS makes these available globally via a single MCP server connected once per agent application.

---

## The Two-Layer Model

```
Layer 1 — Meta (.agents/)
Instructions to the agent BUILDING and MAINTAINING gacs-mcp.
These files govern this repository itself.

Layer 2 — Runtime (library/)
Content the MCP server SERVES to agents in your projects.
This is what every connected agent consumes.
```

These layers are completely separate. Never mix them.

---

## Repository Structure

```
gacs-mcp/
├── AGENTS.md                    ← This file. Read first, always.
├── CLAUDE.md                    ← References this file (Claude Desktop)
├── .cursorrules                 ← Cursor entry point → references AGENTS.md
├── .windsurfrules               ← Windsurf entry point → references AGENTS.md
├── .github/
│   └── copilot-instructions.md  ← Copilot entry point → references AGENTS.md
│
├── .agents/                     ← Meta layer. Guides work on THIS repo.
│   ├── rules/
│   ├── skills/
│   ├── workflows/
│   └── memory/
│
├── src/                         ← MCP server runtime code
│   ├── index.js                 ← Entry point. Boot file.
│   ├── loader.js                ← Reads library/ at runtime
│   ├── resources.js             ← MCP Resource handlers
│   ├── tools.js                 ← MCP Tool handlers
│   └── prompts.js               ← MCP Prompt handlers
│
├── library/                     ← Runtime layer. What GACS serves.
│   ├── skills/                  ← Skill packages (directories)
│   ├── rules/                   ← Flat .md rule files
│   ├── workflows/               ← Flat .md workflow files
│   ├── memory/                  ← Flat .md memory files
│   └── prompts/                 ← Flat .md prompt templates
│
├── package.json
├── .env
├── .env.example
├── .gitignore
├── CHANGELOG.md
└── README.md
```

---

## Skill Directory Convention

Skills are directories, not files. Each skill is a self-contained package:

```
library/skills/{domain}/{skill-name}/
├── SKILL.md        ← Required. Frontmatter + instructions.
├── scripts/        ← Optional. .js, .py, .sh executables.
├── references/     ← Optional. Supporting .md docs.
└── assets/         ← Optional. Templates, examples, images.
```

Rules, workflows, memory, and prompts are flat `.md` files — no subdirectory structure.

---

## MCP Primitive Mapping

| Library path | MCP Primitive | URI pattern |
|---|---|---|
| `library/skills/{domain}/{name}/SKILL.md` | Resource | `skill://{domain}/{name}` |
| `library/skills/{domain}/{name}/references/*.md` | Resource | `skill://{domain}/{name}/ref/{file}` |
| `library/rules/{domain}/{name}.md` | Resource | `rule://{domain}/{name}` |
| `library/workflows/{name}.md` | Resource | `workflow://{name}` |
| `library/memory/{name}.md` | Resource | `memory://{name}` |
| `library/prompts/{name}.md` | Prompt | named prompt |

---

## SKILL.md Frontmatter Spec

```yaml
---
title: Human-readable skill name
description: What this skill enables. One to two sentences.
domain: development | architecture | documentation | security | ...
tags: [tag1, tag2]
version: 1.0.0
scripts:
  - scripts/filename.js   # list only if scripts/ exists
references:
  - references/filename.md  # list only if references/ exist
assets:
  - assets/filename.md    # list only if assets/ exist
---
```

---

## Non-Negotiable Conventions

- **URIs are permanent.** Once published, never rename or delete a URI. Agents cache them.
- **Tool names** use `snake_case`. Resource URIs use `scheme://path` format.
- **All source files** use ES modules (`import`/`export`). No CommonJS.
- **No secrets** in `library/`. Secrets go in `.env` only.
- **File length cap:** All `.md` files ≤ 200 lines. All `src/` files ≤ 300 lines.
- **Test before connecting.** Always verify with MCP Inspector before adding to any agent config.

---

## Tech Stack

- **Runtime:** Node.js 18+ (ES modules)
- **MCP SDK:** `@modelcontextprotocol/sdk` (official TypeScript/JS SDK)
- **Validation:** `zod`
- **Transport:** stdio (local, single-user)
- **No TypeScript.** Plain JavaScript with JSDoc comments for type hints.
- **No build step.** Runs directly with `node src/index.js`.

---

## Testing

```bash
# Inspect the server interactively
npx @modelcontextprotocol/inspector node src/index.js

# Verify a specific tool
# In Inspector UI: Tools → list_skills → Run
```

Always confirm ListResources, ListTools, and ListPrompts all return expected items before connecting to any agent.

---

## References

- MCP Specification: https://modelcontextprotocol.io
- SDK Docs: https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/server.md
- Build sequence: `.agents/workflows/build-sequence.md`
- Architecture decisions: `.agents/memory/architecture-decisions.md`
