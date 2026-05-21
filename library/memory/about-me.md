---
title: About Me
description: Persistent context about the agent owner — role, stack, working preferences.
version: 1.0.0
---

# About Me

This file provides persistent context for any agent connected to GACS.
Read this before making architectural decisions or generating opinionated code.

## Role

I am a full-stack developer and technical architect. I primarily build:
- Node.js backend systems and MCP servers
- React and Next.js frontends
- Developer tooling and CLI utilities

## Tech Stack Preferences

- **Language:** JavaScript (ES modules) for Node.js projects; TypeScript for larger frontends
- **Runtime:** Node.js 18+
- **Styling:** Vanilla CSS or Tailwind CSS (confirm version before use)
- **Package manager:** npm
- **No build steps** preferred for server-side tooling

## Working Preferences

- Prefer explicit, readable code over clever one-liners
- Always use `async/await` — no callback nesting
- JSDoc comments on all exported functions
- Error messages must be descriptive — include context, not just the error string
- Variables and functions named for their intent, not their implementation

## Commit Style

Conventional Commits format. See `rule://git/commit-messages` for full spec.
