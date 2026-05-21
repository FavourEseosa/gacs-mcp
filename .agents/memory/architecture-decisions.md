---
title: Architecture Decisions
description: Settled technical decisions for GACS. Do not re-litigate without documented reason.
version: 1.0.0
---

# Architecture Decisions

These decisions are settled. Do not propose reversing them without a documented problem statement.

---

## Transport: stdio, not HTTP

**Decision:** Use `StdioServerTransport` exclusively.

**Reason:** GACS is a local, single-user server. stdio is the correct MCP transport for this profile — simpler, no port conflicts, no auth needed, and every major agent app (Claude Desktop, Cursor, Windsurf, Copilot) supports it natively by spawning the process directly.

HTTP transport would be appropriate only if sharing GACS across multiple machines or team members. That is not the current use case.

---

## Language: Plain JavaScript, not TypeScript

**Decision:** All `src/` files are plain `.js` with `"type": "module"` in `package.json`.

**Reason:** No build step means no `tsc`, no `dist/`, no watch process. The server runs with `node src/index.js` directly. This reduces friction for editing and restarting. JSDoc comments provide type hints for IDE support without compilation overhead.

---

## High-level McpServer API, not low-level Server

**Decision:** Use `McpServer` from `@modelcontextprotocol/sdk/server/mcp.js`.

**Reason:** The high-level API provides `.tool()`, `.resource()`, `.prompt()` registration methods that handle schema validation, request routing, and error formatting internally. The low-level `Server` class requires manual `setRequestHandler` calls for each message type — more verbose and more prone to protocol mistakes.

---

## Skill structure: directory with SKILL.md, not flat file

**Decision:** Every skill is a directory containing `SKILL.md` plus optional `scripts/`, `references/`, `assets/` subdirectories.

**Reason:** Skills need to carry executable logic, reference data, and templates alongside their instructions. A flat file cannot do this. The directory structure also makes skills self-contained and portable — copy the folder and you have the full capability package.

---

## Single source of truth: library/ markdown files

**Decision:** Library content lives in `.md` files. The server reads and serves them at runtime. There is no database, no content registry, no generated index file.

**Reason:** Markdown files are human-readable, git-diffable, and editable without running any code. Adding a skill means creating a directory. Updating a rule means editing a file. The loader discovers content by scanning the filesystem — no registration step needed.

---

## Cursor .mdc conversion: dedicated tool, not URI variant

**Decision:** A separate `get_rules_as_mdc` tool handles Cursor's format, not a `?format=mdc` query parameter on resource URIs.

**Reason:** MCP resource URIs should be stable and format-agnostic. Encoding format preferences in URIs couples the content layer to client implementation details. A tool is the correct primitive for transformation logic — it is model-controlled, clearly named, and does not pollute the resource namespace.

The `globs` and `alwaysApply` fields in rule frontmatter are optional and ignored by all non-Cursor tools.

---

## YAML frontmatter as the metadata contract

**Decision:** All library files use YAML frontmatter. The loader parses frontmatter to build resource metadata (name, description, domain, tags). Content below the frontmatter block is the resource body.

**Reason:** Frontmatter is widely understood, editor-supported, and keeps metadata co-located with content. Separate sidecar files or a central registry would create sync problems.
