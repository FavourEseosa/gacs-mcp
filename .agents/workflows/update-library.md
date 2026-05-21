---
description: Workflow for adding or editing content in library/ after GACS is built
---

# Update Library Content

Use this workflow whenever adding a new skill, rule, workflow, prompt, or memory file to `library/` — or editing existing content.

---

## Step 1 — Identify the Content Type

| What you're adding | Where it goes | Structure |
|---|---|---|
| Reusable capability | `library/skills/{domain}/{name}/` | Directory with SKILL.md |
| Behavioural constraint | `library/rules/{domain}/name.md` | Flat file |
| Multi-step process | `library/workflows/name.md` | Flat file |
| Persistent context | `library/memory/name.md` | Flat file |
| Prompt template | `library/prompts/name.md` | Flat file |

---

## Step 2 — Check for Duplicates

Before creating a new file, run:

```
# In Inspector or via agent:
list_skills()
list_rules()
```

Or check the directory manually. Do not create a new file if an existing one covers the same ground — edit the existing file instead.

---

## Step 3 — Author the Content

For skills: follow `.agents/skills/add-skill/SKILL.md` fully.

For all other types: follow the authoring rules in `.agents/rules/library-authoring.md`.

Key checks before saving:
- Frontmatter is valid YAML and contains all required fields.
- File is ≤ 200 lines.
- No secrets or personal credentials in the content.
- Language is imperative and specific, not passive or vague.

---

## Step 4 — Verify via Inspector

```bash
npm run inspect
```

Confirm:
- The new URI appears in the appropriate list (ListResources or ListPrompts).
- ReadResource or GetPrompt returns the correct content.
- No existing URIs have broken (ListResources count should be previous count + new additions).

---

## Step 5 — Commit

Use the correct commit type:

```
content(skills): add {domain}/{skill-name} skill
content(rules): add {domain}/{rule-name} rule
content(memory): update about-me with current project context
content(prompts): add {prompt-name} prompt template
```

---

## Step 6 — Update README.md

Update "Using GACS with an Agent" section in `README.md` that briefly explains how to use the skill, rule, workflow, prompt, or memory newly added.
---

## Editing Existing Content

1. Edit the file directly.
2. Bump the `version` field in frontmatter (patch version for small edits, minor for significant rewrites).
3. Verify via Inspector — confirm ReadResource returns the updated content.
4. Commit: `content({type}): update {name} — {one-line reason}`

Never rename a file or change its URI-mapped path. This breaks all agent caches. If a rename is truly necessary, document it in `.agents/memory/architecture-decisions.md` and keep the old file as a deprecated stub.