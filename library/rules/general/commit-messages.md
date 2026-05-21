---
title: Commit Message Rules
description: Enforces Conventional Commits format for all commits in any project.
domain: git
globs: ""
alwaysApply: false
version: 1.0.0
---

# Commit Message Rules

All commits must follow Conventional Commits format. This enables automated changelogs,
semantic versioning, and clean git history.

## Format

```
{type}({scope}): {short description}

{optional body — explain WHY, not WHAT}
```

The subject line must be ≤ 72 characters. Present tense, imperative mood: "add", not "added".

## Allowed Types

| Type | When to use |
|---|---|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `content` | Library content additions or edits |
| `refactor` | Code change with no behaviour change |
| `docs` | Documentation only |
| `chore` | Build config, dependencies, tooling |
| `test` | Tests only |

## Scopes

Use the name of the affected module, package, or content area.
Examples: `loader`, `tools`, `resources`, `skills`, `rules`, `server`, `config`

## Examples

```
feat(tools): add search_library tool with keyword matching

fix(loader): handle missing SKILL.md without crashing server

content(skills): add development/code-review skill package

docs(readme): add agent connection instructions for Cursor
```

## Never

- Mix unrelated changes in one commit
- Commit broken code — run the server first
- Use vague messages: "fix stuff", "update", "wip"
