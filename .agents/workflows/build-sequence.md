---
title: GACS Build Sequence
description: Ordered phases for building the GACS MCP server from scratch
version: 1.0.0
---

# GACS Build Sequence

Follow these phases in order. Complete and verify each phase before starting the next. Do not parallelise phases.

---

## Phase 0 — Confirm Understanding

Before writing any code, summarise to the user:
1. What GACS is and the problem it solves
2. The two-layer model (meta vs runtime)
3. The complete folder structure with roles
4. How MCP primitives map to `library/`
5. The skill directory convention

Wait for explicit user confirmation to proceed.

---

## Phase 1 — Repository Scaffold

Create the full directory structure:

```bash
mkdir -p src
mkdir -p library/skills library/rules library/workflows library/memory library/prompts
mkdir -p .agents/rules .agents/skills .agents/workflows .agents/memory
mkdir -p .github
```

Create configuration files:

**`package.json`**
```json
{
  "name": "gacs-mcp",
  "version": "1.0.0",
  "description": "Global Agent Context Server — MCP server for shared agent context",
  "type": "module",
  "main": "src/index.js",
  "scripts": {
    "start": "node src/index.js",
    "inspect": "npx @modelcontextprotocol/inspector node src/index.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "latest",
    "zod": "latest"
  }
}
```

**`.env.example`**
```
LIBRARY_PATH=./library
LOG_LEVEL=info
```

**`.gitignore`**
```
node_modules/
.env
*.log
.DS_Store
```

Run `npm install` and confirm `node_modules/` is created.

**Checkpoint:** `node -e "import('@modelcontextprotocol/sdk/server/mcp.js').then(() => console.error('SDK OK'))"` must print `SDK OK`.

---

## Phase 2 — Build loader.js

`src/loader.js` is the filesystem engine. It must:
- Read `LIBRARY_PATH` from `.env` (default `./library`)
- Scan `library/skills/` recursively, find directories containing `SKILL.md`
- Parse YAML frontmatter from all `.md` files
- Return structured objects for skills, rules, workflows, memory, prompts
- Handle missing files gracefully (log warning, skip — never crash)

**Checkpoint:** `node -e "import('./src/loader.js').then(m => m.loadAll().then(r => console.error(JSON.stringify(Object.keys(r)))))"` must print the library categories.

---

## Phase 3 — Build resources.js

`src/resources.js` registers all library content as MCP Resources.

Export a single function: `registerResources(server)`

Register every item from `loader.js` with the correct URI scheme per `AGENTS.md`. Use `server.resource()` from the high-level `McpServer` API.

**Checkpoint (Inspector):** ListResources returns URIs for every file in `library/`. ReadResource on any URI returns the file content.

---

## Phase 4 — Build tools.js

`src/tools.js` registers the active query tools.

Export a single function: `registerTools(server)`

Implement these tools in order:
1. `list_skills(domain?)` — lists skill URIs, optionally filtered
2. `list_rules(domain?)` — lists rule URIs, optionally filtered
3. `get_my_context()` — returns all memory files concatenated
4. `search_library(query)` — keyword search across all content
5. `get_rules_as_mdc(domain?)` — returns rules with Cursor `.mdc` frontmatter injected

**Checkpoint (Inspector):** ListTools returns all 5 tools. Each tool returns expected output when called with valid parameters.

---

## Phase 5 — Build prompts.js

`src/prompts.js` registers prompt templates.

Export a single function: `registerPrompts(server)`

Load all files from `library/prompts/`. Register each as a named prompt using `server.prompt()`. Interpolate `{{argument}}` placeholders if the frontmatter declares `arguments`.

**Checkpoint (Inspector):** ListPrompts returns all prompt files. GetPrompt returns the template content.

---

## Phase 6 — Build index.js

`src/index.js` wires everything together:

```js
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { registerResources } from './resources.js'
import { registerTools } from './tools.js'
import { registerPrompts } from './prompts.js'

const server = new McpServer(
  { name: 'gacs', version: '1.0.0' },
  {
    capabilities: { tools: {}, resources: {}, prompts: {} },
    instructions: 'GACS provides global skills, rules, workflows, and prompts. Call list_skills to discover available capabilities.'
  }
)

registerResources(server)
registerTools(server)
registerPrompts(server)

const transport = new StdioServerTransport()
await server.connect(transport)
console.error('GACS MCP server running')
```

**Checkpoint (Inspector):** Full end-to-end test. All resources, tools, and prompts visible and callable.

---

## Phase 7 — Seed Library Content

Add at minimum:
- `library/memory/about-me.md` — your role, stack, working preferences
- `library/rules/general/commit-messages.md`
- One starter skill of your choice

Verify each appears via Inspector after adding.

---

## Phase 8 — Connect Agents

Add the GACS config entry to each agent's config file using the absolute path to `src/index.js`. Restart each agent. Verify the connection indicator appears.

Document the connected agents in `README.md`.

---

## Phase 9 — Write README and CHANGELOG

`README.md`: Setup instructions, how to add content, how to connect each agent.
`CHANGELOG.md`: `## [1.0.0] — {date}` with a brief list of what was built.

Commit: `docs: initial README and CHANGELOG`
