---
title: MCP Conventions
description: Protocol rules for building and extending the GACS MCP server
applies-to: src/**/*.js
version: 1.0.0
---

# MCP Conventions

Follow these rules precisely. They ensure GACS remains protocol-compliant and that all connected agents receive consistent, stable interfaces.

---

## SDK Usage

Always import from the official SDK:

```js
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js'
```

Use `McpServer` (high-level) not `Server` (low-level). `McpServer` provides `.tool()`, `.resource()`, and `.prompt()` registration methods which are cleaner and less error-prone.

---

## Server Initialisation

```js
const server = new McpServer(
  { name: 'gacs', version: '1.0.0' },
  {
    capabilities: { tools: {}, resources: {}, prompts: {} },
    instructions: 'GACS provides global skills, rules, workflows, and prompts. Call list_skills to discover available capabilities. Call get_my_context to load persistent memory.'
  }
)
```

The `instructions` field is injected into the system prompt of connected agents. Keep it concise and action-oriented.

---

## URI Naming Rules

| Primitive | Scheme | Pattern | Example |
|---|---|---|---|
| Skill (primary) | `skill://` | `skill://{domain}/{name}` | `skill://development/code-review` |
| Skill (reference) | `skill://` | `skill://{domain}/{name}/ref/{file}` | `skill://development/code-review/ref/checklist` |
| Rule | `rule://` | `rule://{domain}/{name}` | `rule://general/commit-messages` |
| Workflow | `workflow://` | `workflow://{name}` | `workflow://feature-development` |
| Memory | `memory://` | `memory://{name}` | `memory://about-me` |

### URI Permanence Rule

**Once a URI is registered and committed, it must never be renamed or removed.** Connected agents cache resource lists. Breaking a URI silently fails for all consumers.

To deprecate a resource: keep the URI, update the content to say it is deprecated and point to the replacement URI.

---

## Tool Registration

```js
server.tool(
  'list_skills',
  'Lists all available skills, optionally filtered by domain.',
  {
    domain: z.string().optional().describe('Filter by domain name, e.g. "development"'),
  },
  async ({ domain }) => {
    // implementation
    return { content: [{ type: 'text', text: result }] }
  }
)
```

Rules:
- Tool names: `snake_case`.
- Every tool must have a description string. This is how agents decide when to call it.
- Input schema defined with `zod`. Every parameter must have `.describe()`.
- Return `{ content: [{ type: 'text', text: string }] }` for text output.
- Throw `new McpError(ErrorCode.InternalError, message)` on failure — never throw plain errors from tool handlers.

---

## Resource Registration

```js
server.resource(
  'skill-code-review',
  'skill://development/code-review',
  { mimeType: 'text/markdown', description: 'Code review skill instructions' },
  async (uri) => ({
    contents: [{ uri: uri.href, mimeType: 'text/markdown', text: content }]
  })
)
```

- Resource name (first arg) must be unique across all registrations.
- Use `text/markdown` mimeType for all `.md` content.
- `uri.href` must match the URI string exactly.

---

## Prompt Registration

```js
server.prompt(
  'start-feature',
  'Initiates a structured feature development session.',
  [{ name: 'feature_name', description: 'Name of the feature', required: true }],
  async ({ feature_name }) => ({
    messages: [{
      role: 'user',
      content: { type: 'text', text: compiledTemplate }
    }]
  })
)
```

---

## Stdio Transport Rules

- **Never write to stdout** except via the MCP transport. Any `console.log` will corrupt the JSON-RPC stream and break all connected agents.
- Use `console.error` for all diagnostics. Stderr is safe.
- The transport is started once in `index.js`. Never re-initialise it.

---

## Extending the Server

When adding a new resource category (e.g. `library/templates/`):

1. Add the loader logic to `loader.js`.
2. Define a new URI scheme (e.g. `template://`).
3. Register resources in `resources.js`.
4. Document the decision in `.agents/memory/architecture-decisions.md`.
5. Update `AGENTS.md` primitive mapping table.
6. Test with Inspector before committing.
