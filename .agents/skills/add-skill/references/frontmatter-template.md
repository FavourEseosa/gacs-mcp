---
title: SKILL.md Frontmatter Template
description: Copy-paste template for new SKILL.md files
---

# SKILL.md Frontmatter Template

Copy this block exactly. Remove array items that are empty rather than leaving `[]`.

```yaml
---
title: Human-Readable Skill Title
description: One to two sentences describing what this skill enables an agent to do.
domain: kebab-case-domain
tags: [tag1, tag2]
version: 1.0.0
scripts:
  - scripts/filename.js
references:
  - references/filename.md
assets:
  - assets/filename.ext
---
```

## Field Rules

| Field | Required | Format | Notes |
|---|---|---|---|
| `title` | Yes | Title Case | Human readable |
| `description` | Yes | Sentence | Used by agent for discovery |
| `domain` | Yes | kebab-case | Must match directory name |
| `tags` | Yes | array | At least one tag |
| `version` | Yes | semver | Start at `1.0.0` |
| `scripts` | No | array of paths | Omit if no scripts/ |
| `references` | No | array of paths | Omit if no references/ |
| `assets` | No | array of paths | Omit if no assets/ |

## Minimal Example (no optional subdirs)

```yaml
---
title: Bug Investigation
description: Systematic process for diagnosing and isolating software bugs.
domain: development
tags: [debugging, investigation]
version: 1.0.0
---
```

## Full Example (all subdirs)

```yaml
---
title: Code Review
description: Structured approach to reviewing pull requests for quality, correctness, and consistency.
domain: development
tags: [code-quality, pr, review]
version: 1.0.0
scripts:
  - scripts/lint-diff.py
references:
  - references/review-checklist.md
  - references/common-patterns.md
assets:
  - assets/pr-template.md
---
```
