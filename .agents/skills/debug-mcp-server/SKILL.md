---
title: Debug GACS MCP Server
description: Diagnose and fix connection failures, missing resources, and tool errors in the GACS server
domain: gacs-maintenance
tags: [debugging, mcp, inspector]
version: 1.0.0
references:
  - references/common-errors.md
---

# Debug GACS MCP Server

Use this when the server fails to start, an agent cannot connect, resources are missing, or a tool returns an error.

---

## Primary Debug Tool: MCP Inspector

```bash
npx @modelcontextprotocol/inspector node src/index.js
```

Opens an interactive browser UI. Use it to:
- Browse registered Resources, Tools, and Prompts
- Call tools manually with custom parameters
- Read raw JSON-RPC messages
- Identify which primitives are missing or malformed

Always start here before checking logs or code.

---

## Diagnostic Sequence

Work through these in order. Stop at the first failure and fix it before continuing.

**1. Does the server start?**
```bash
node src/index.js
```
If it crashes immediately, read the stderr output. Usually a missing import, syntax error, or missing `library/` directory.

**2. Does Inspector connect?**
Run the Inspector command. If it cannot connect, the transport is not initialising. Check `index.js` — the `StdioServerTransport` must be created and `await server.connect(transport)` must be called.

**3. Does ListResources return expected URIs?**
In Inspector: Resources → ListResources. If a resource is missing:
- Check the file exists at the correct path in `library/`.
- Check `SKILL.md` exists for skill directories (not just the folder).
- Check `loader.js` is scanning the correct base path.
- Confirm the URI scheme matches `mcp-conventions.md`.

**4. Does ReadResource return content?**
Click a resource URI. If it returns empty or errors:
- Open the file and confirm it has valid frontmatter.
- Check `loader.js` is reading the file path correctly.
- Confirm no encoding issues (UTF-8 only).

**5. Does ListTools return all tools?**
If a tool is missing, check `tools.js` — the tool must be registered inside the exported `registerTools(server)` function, which must be called from `index.js`.

**6. Does calling a tool return expected output?**
If a tool returns an error: read the error message. Check the tool handler's `try/catch` block. Add a temporary `console.error` to inspect intermediate values.

---

## Agent Connection Failures

If an agent (Claude Desktop, Cursor, etc.) shows the server as disconnected:

1. Confirm the path in the agent's config is **absolute**, not relative.
2. Confirm `node` is on the PATH the agent uses (run `which node` and use the full path if needed, e.g. `/usr/local/bin/node`).
3. Confirm no stdout pollution — search all `src/` files for `console.log`. Every one must be changed to `console.error`.
4. Fully quit and restart the agent application after any config change.

---

## Log Location

For Claude Desktop:
```bash
# macOS
cat ~/Library/Logs/Claude/mcp-server-gacs.log
```

For Cursor: Output panel → "MCP Logs"

---

## References

- `references/common-errors.md` — Error messages and their fixes
- MCP conventions: `.agents/rules/mcp-conventions.md`
