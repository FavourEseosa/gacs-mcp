---
title: Library Authoring Rules
description: How to create and edit content files in library/
applies-to: library/**/*.md
version: 1.0.0
---

# Library Authoring Rules

These rules govern all `.md` files written into `library/`. They ensure the MCP server can parse content correctly and that agents consume it effectively.

---

## File Length

Hard cap: **200 lines per file**. If content exceeds this, split into a `references/` subdirectory and link from the main file.

---

## Skill Authoring

### Directory Structure

```
library/skills/{domain}/{skill-name}/
├── SKILL.md          ← Required
├── scripts/          ← Optional
├── references/       ← Optional
└── assets/           ← Optional
```

- `{domain}` and `{skill-name}` must be `kebab-case`.
- Only create optional subdirectories when content for them exists.
- List all optional files explicitly in `SKILL.md` frontmatter.

### SKILL.md Required Frontmatter

```yaml
---
title: Title Case Name
description: One to two sentences. What this skill enables an agent to do.
domain: kebab-case-domain
tags: [tag1, tag2]
version: 1.0.0
scripts: []        # paths relative to skill root, or omit if empty
references: []     # paths relative to skill root, or omit if empty
assets: []         # paths relative to skill root, or omit if empty
---
```

### SKILL.md Body

- Open with an H1 matching `title`.
- State the skill's purpose in one short paragraph.
- Use H2 sections for distinct phases or concepts.
- Write in **imperative second person**: "Do X", "Use Y", "Avoid Z".
- Never use passive voice: not "It should be noted" — write "Note that".
- End with a `## References` section listing any linked files.

---

## Rule Authoring

Rules are flat `.md` files in `library/rules/{domain}/`.

### Required Frontmatter

```yaml
---
title: Rule Title
description: One sentence. What behaviour this rule enforces.
domain: general | security | git | ...
globs: src/**/*.js     # optional: Cursor .mdc glob pattern
alwaysApply: false     # optional: Cursor .mdc flag
version: 1.0.0
---
```

`globs` and `alwaysApply` are ignored by all agents except Cursor's `get_rules_as_mdc` tool.

### Rule Body

- State the rule clearly in the first paragraph.
- Use bullet lists for specific do/don't items.
- Provide a short code example where the rule applies to code.
- Keep it actionable: every line should change agent behaviour.

---

## Workflow Authoring

Workflows are flat `.md` files in `library/workflows/`.

### Required Frontmatter

```yaml
---
title: Workflow Title
description: What process this workflow guides.
version: 1.0.0
---
```

### Workflow Body

- Numbered steps only. No prose-only sections.
- Each step should be independently completable.
- Include a verification step at the end.

---

## Memory Authoring

Memory files are flat `.md` files in `library/memory/`. No strict schema — write as structured reference notes the agent reads for persistent context.

- Use H2 headings to separate topics.
- Keep factual and specific. Not aspirational.
- Update when facts change. Stale memory is worse than no memory.

---

## Prompt Authoring

Prompts are flat `.md` files in `library/prompts/`. The MCP server exposes them via the `GetPrompt` handler.

### Required Frontmatter

```yaml
---
title: Prompt Title
description: When to invoke this prompt. What it produces.
arguments:        # optional, list named variables the template uses
  - name: arg_name
    description: What this argument is
    required: true
version: 1.0.0
---
```

### Prompt Body

Use `{{arg_name}}` syntax for interpolated arguments. Write the full prompt text as the body.

---

## General Rules for All Files

- File names: `kebab-case.md`
- Never commit placeholder content. Every file must be functional as written.
- Never store secrets, API keys, or personal credentials in `library/`.
- Run `npx @modelcontextprotocol/inspector node src/index.js` after adding any new file to confirm it appears in `ListResources` or `ListPrompts`.
