---
title: Tech Stack and Environment
description: Runtime, dependencies, and tooling for GACS
version: 1.0.0
---

# Tech Stack and Environment

---

## Runtime

- **Node.js** 18 or later (required by MCP SDK)
- **ES Modules** — `"type": "module"` in `package.json`
- **No build step** — runs directly with `node src/index.js`

---

## Dependencies

| Package | Version | Role |
|---|---|---|
| `@modelcontextprotocol/sdk` | latest | MCP server framework |
| `zod` | latest | Input schema validation for tools |

No other runtime dependencies. Keep it minimal.

---

## Dev Tools

| Tool | Command | Role |
|---|---|---|
| MCP Inspector | `npm run inspect` | Test and debug the server interactively |
| Node REPL | `node` | Quick logic checks |

No test framework, no linter, no formatter configured by default. Add if the project grows to warrant it.

---

## Environment Variables

Defined in `.env` (not committed). Template in `.env.example`.

| Variable | Default | Description |
|---|---|---|
| `LIBRARY_PATH` | `./library` | Path to the library directory. Override to point to a different location. |
| `LOG_LEVEL` | `info` | Controls `console.error` verbosity. Values: `debug`, `info`, `warn`, `error`. |

Load with the Node.js built-in:
```js
import { readFileSync } from 'fs'
// or use a minimal dotenv loader
```

Do not add `dotenv` as a dependency — use native Node.js for `.env` parsing or a one-line loader.

---

## File Encoding

All files: UTF-8. No BOM. LF line endings (not CRLF). Configure `.gitattributes` if working across Windows and macOS.

---

## Node Path Considerations

When adding GACS to agent configs, use the absolute path to `node`:

```bash
which node
# e.g. /usr/local/bin/node  or  /opt/homebrew/bin/node
```

Use this full path in agent config files. Agent apps do not inherit the shell PATH and `node` may not resolve without it.

---

## Inspector Command

```bash
npx @modelcontextprotocol/inspector node src/index.js
```

The `npm run inspect` script in `package.json` is an alias for this. Run before every commit that touches `src/`.
