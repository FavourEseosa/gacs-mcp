---
title: Add a Tool to GACS Server
description: Process for registering a new MCP Tool in src/tools.js
domain: gacs-maintenance
tags: [mcp, server, tools]
version: 1.0.0
---

# Add a Tool to GACS Server

Use this when extending GACS with a new callable function — something an agent actively invokes to query or act on the library.

---

## When to Add a Tool vs a Resource

| Add a Tool when... | Add a Resource when... |
|---|---|
| The agent needs to query/filter content | The agent reads a specific file |
| Logic is required (search, transform) | Content is static markdown |
| The Cursor `.mdc` conversion is needed | A skill/rule needs direct access |
| The agent needs combined output | Single document access is enough |

---

## Step 1 — Define the Tool

Before writing code, answer:
1. What is the tool's `snake_case` name?
2. What does it do in one sentence? (This becomes the description.)
3. What input parameters does it need? What type is each?
4. What does it return?

---

## Step 2 — Add to tools.js

Open `src/tools.js`. Add registration using the `McpServer` high-level API:

```js
server.tool(
  'tool_name',                              // snake_case
  'Clear description for agent discovery.', // shown to agent
  {
    param_name: z.string()
      .optional()
      .describe('What this parameter does'),
  },
  async ({ param_name }) => {
    try {
      const result = await yourLogic(param_name)
      return {
        content: [{ type: 'text', text: result }]
      }
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `tool_name failed: ${error.message}`
      )
    }
  }
)
```

Rules:
- Description must explain WHEN and WHY to call this tool, not just what it does.
- Every parameter must have `.describe()`.
- Always wrap implementation in `try/catch`.
- Never `console.log`. Use `console.error` for diagnostics.

---

## Step 3 — Implement the Logic

If the tool requires non-trivial logic (e.g. search, filtering, format conversion), extract it into a named helper function below the registration block. Keep the registration handler itself ≤ 20 lines.

For the `get_rules_as_mdc` Cursor tool specifically — see `.agents/memory/architecture-decisions.md` for the conversion approach.

---

## Step 4 — Update tools.js Exports

`tools.js` exports a single `registerTools(server)` function. Confirm the new tool is registered inside that function, not at module scope.

---

## Step 5 — Verify

```bash
npx @modelcontextprotocol/inspector node src/index.js
```

1. Tools → ListTools → confirm the new tool appears with correct name and description.
2. Call the tool with valid parameters → confirm expected output.
3. Call the tool with missing required parameters → confirm graceful error.

---

## Step 6 — Commit

```
feat(tools): add {tool_name}
```

Include a one-line body explaining why the tool was added.
