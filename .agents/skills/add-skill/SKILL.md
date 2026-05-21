---
title: Add a Skill to GACS Library
description: Step-by-step process for creating a new skill package in library/skills/
domain: gacs-maintenance
tags: [library, content, skill-authoring]
version: 1.0.0
references:
  - references/frontmatter-template.md
---

# Add a Skill to GACS Library

Use this skill whenever adding a new capability to the GACS library. Follow every step in order. Do not skip the verification step.

---

## Step 1 — Determine Placement

Decide the domain and skill name:
- Domain: choose an existing domain folder or create a new `kebab-case` one.
- Skill name: `kebab-case`, descriptive, noun-phrase preferred (e.g. `code-review`, `system-design`).
- Full path: `library/skills/{domain}/{skill-name}/`

If creating a new domain, add it to the domain list in `AGENTS.md` under the MCP Primitive Mapping table.

---

## Step 2 — Create the Directory Structure

```bash
mkdir -p library/skills/{domain}/{skill-name}
```

Only create optional subdirectories if you have content for them:

```bash
mkdir library/skills/{domain}/{skill-name}/scripts      # if scripts needed
mkdir library/skills/{domain}/{skill-name}/references   # if ref docs needed
mkdir library/skills/{domain}/{skill-name}/assets       # if templates/assets needed
```

---

## Step 3 — Write SKILL.md

Create `library/skills/{domain}/{skill-name}/SKILL.md`.

Use the frontmatter template in `references/frontmatter-template.md`.

Body requirements:
- H1 matching `title` field.
- One-paragraph purpose statement.
- Imperative voice throughout. ("Do X", "Use Y", "Avoid Z")
- H2 sections for each major concept or phase.
- `## References` section at end listing any linked files with relative paths.
- Maximum 200 lines total.

---

## Step 4 — Add Optional Content

**scripts/:** Executable files only. Each script must be referenced in `SKILL.md` frontmatter and described in the `## References` section with its purpose and invocation.

**references/:** Supporting `.md` docs. Each must be ≤ 200 lines. List in frontmatter `references` array.

**assets/:** Templates, examples, images. List in frontmatter `assets` array.

---

## Step 5 — Register in loader.js

`loader.js` auto-discovers skill directories by scanning for `SKILL.md` files. No manual registration needed for the primary resource.

If you added `references/` files, confirm `loader.js` indexes sub-resources correctly by checking the `hasReferences` logic.

---

## Step 6 — Verify

```bash
npx @modelcontextprotocol/inspector node src/index.js
```

In the Inspector UI:
1. Resources → ListResources → confirm `skill://{domain}/{skill-name}` appears.
2. ReadResource on that URI → confirm SKILL.md content is returned.
3. If references exist → confirm `skill://{domain}/{skill-name}/ref/{file}` URIs appear.

Do not commit until all expected URIs are present and readable.

---

## Step 7 — Commit

```
content(skills): add {domain}/{skill-name} skill
```

## References

- `references/frontmatter-template.md` — Copy-paste frontmatter for SKILL.md
- MCP conventions: `.agents/rules/mcp-conventions.md`
- Library authoring rules: `.agents/rules/library-authoring.md`
