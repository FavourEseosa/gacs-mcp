---
title: Git Workflow Rules
description: Commit conventions and branch discipline for gacs-mcp
version: 1.0.0
---

# Git Workflow Rules

---

## Commit Message Format

```
{type}({scope}): {short description}

{optional body — explain WHY, not WHAT}
```

### Types

| Type | When to use |
|---|---|
| `feat` | New skill, tool, resource, or prompt added |
| `fix` | Bug fix in src/ |
| `content` | Adding or updating files in library/ |
| `refactor` | Code change with no behaviour change |
| `docs` | README, AGENTS.md, CHANGELOG updates |
| `chore` | package.json, .gitignore, .env.example |
| `test` | Inspector test results or test scripts |

### Scopes

`server` | `loader` | `resources` | `tools` | `prompts` | `skills` | `rules` | `workflows` | `memory` | `config`

### Examples

```
feat(tools): add get_rules_as_mdc for Cursor agent support

content(skills): add development/code-review skill package

fix(loader): handle missing SKILL.md gracefully with warning

docs(agents): update architecture-decisions with stdio rationale
```

---

## Branch Naming

```
{type}/{short-description}

feat/add-debugging-skill
fix/loader-missing-skill-md
content/add-security-rules
```

---

## What to Commit Together

- `src/` changes and their corresponding `library/` content additions: separate commits.
- Never bundle unrelated files in one commit.
- One logical change per commit.

---

## What Never to Commit

- `.env` — ever, under any circumstances.
- `node_modules/`
- `.DS_Store` or editor config files not in `.gitignore`
- Broken server code. Always run Inspector before committing `src/` changes.
- Placeholder `.md` files with TODO content.

---

## Before Every Commit on src/

```bash
npx @modelcontextprotocol/inspector node src/index.js
```

Confirm the server starts, ListResources returns expected URIs, and ListTools returns all registered tools. Only commit if clean.
