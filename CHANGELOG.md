# Changelog

All notable changes to GACS are documented here.
Format: [Semantic Versioning](https://semver.org). Types: `feat`, `fix`, `content`, `docs`, `chore`.

---

## [1.0.0] — 2026-04-11

### Built

- `src/loader.js` — filesystem engine, YAML frontmatter parser, all 5 content type loaders
- `src/resources.js` — MCP Resource registration for skills, rules, workflows, memory
- `src/tools.js` — 5 tools: `list_skills`, `list_rules`, `get_my_context`, `search_library`, `get_rules_as_mdc`
- `src/prompts.js` — MCP Prompt registration with `{{argument}}` interpolation
- `src/index.js` — server entry point, StdioServerTransport

### Library Seeded

- `library/memory/about-me.md` — user role, stack, and working preferences
- `library/rules/general/commit-messages.md` — Conventional Commits enforcement
- `library/skills/development/code-review/` — structured code review skill
- `library/workflows/start-feature.md` — feature kick-off workflow
- `library/prompts/review-this-code.md` — code review prompt template

### Config

- `package.json`, `.env.example`, `.gitignore`, `.env`
