# GACS — Global Agent Context Server

A locally-running MCP server that supplies any AI agent with a shared library of
skills, rules, workflows, prompts, and memory — eliminating the need to copy context
files into every project.

## What It Solves

Without GACS, every new project requires duplicating `CLAUDE.md`, `.cursorrules`,
skill files, rule docs, etc. GACS makes these available globally via a single MCP
server connected once per agent application.

---

## Quick Start

```bash
git clone <repo-url> gacs-mcp
cd gacs-mcp
npm install
cp .env.example .env
# Edit .env if needed (defaults work out of the box)
node src/index.js
```

Verify with the MCP Inspector:

```bash
npm run inspect
```

---

## Adding Content

### Add a skill
Follow `.agents/skills/add-skill/SKILL.md`.

### Add a rule
Create `library/rules/{domain}/{name}.md` with required frontmatter.
See `.agents/rules/library-authoring.md`.

### Add a workflow
Create `library/workflows/{name}.md` with required frontmatter.

### Add a memory file
Create `library/memory/{name}.md`.

### Add a prompt
Create `library/prompts/{name}.md`. Use `{{arg}}` for interpolated arguments.

---

## Connecting Agents

### Claude Desktop

Edit `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS)
or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "gacs-mcp": {
      "command": "node",
      "args": ["C://absolute//path-to//gacs-mcp//src//index.js"]
    }
  }
}
```

Use the **absolute path** to `node` if it is not on the agent's PATH:

```json
{
  "mcpServers": {
    "gacs-mcp": {
      "command": "C://Program Files//nodejs//node.exe",
      "args": ["C://absolute//path-to//gacs-mcp//src//index.js"]
    }
  }
}
```

### Cursor

In `.cursor/mcp.json` (or global MCP settings):

```json
{
  "mcpServers": {
    "gacs-mcp": {
      "command": "node",
      "args": ["C://absolute//path-to//gacs-mcp//src//index.js"]
    }
  }
}
```

Restart the agent application after config changes.

---

## Available Tools

| Tool | Description |
|---|---|
| `list_skills` | Lists all skills, optionally filtered by domain |
| `list_rules` | Lists all rules, optionally filtered by domain |
| `list_workflows` | Lists all workflows |
| `list_prompts` | Lists all prompt templates |
| `get_my_context` | Returns all memory files concatenated |
| `search_library` | Keyword search across all content |
| `get_rules_as_mdc` | Returns rules in Cursor .mdc format |

---

## Using GACS with an Agent

Once connected, you interact with GACS entirely through your agent's chat interface.
You never call tools directly — you ask the agent naturally and it invokes them.

### Discover what's available

Ask your agent to list content by type:

```
What skills are available in GACS?
List all the rules you have access to.
What workflows does GACS have?
```

The agent calls `list_skills`, `list_rules`, or `list_workflows` and returns the URIs
and descriptions. You can then reference a specific item by its URI.

### Load your persistent context

At the start of any session, tell your agent:

```
Load my GACS context.
```

The agent calls `get_my_context` and reads all your `library/memory/` files — your role,
stack preferences, and working style — into its active context for the session.

### Read a specific skill, rule, or workflow

Resources are accessed by URI. Once you know the URI (from a list call or from memory),
ask the agent to read it:

```
Read skill://development/code-review and apply it to this file.
Read rule://general/commit-messages before writing my commit.
Follow workflow://start-feature to kick off this task.
```

The agent fetches the full content of that resource and acts on it.

### Search across everything

If you're not sure where something lives:

```
Search GACS for anything about pull requests.
Search the library for security rules.
```

The agent calls `search_library` and returns matching URIs with context snippets.

### Use a prompt template

Prompts are invoked by name. Ask the agent to use a prompt by referencing its name:

```
Use the review-this-code prompt on the following snippet: ...
```

The agent retrieves the prompt template, fills in the `{{code}}` argument with your
snippet, and runs it.

### Cursor: apply rules automatically

For Cursor users, export rules as `.mdc` files and place them in `.cursor/rules/`:

```
Give me the GACS rules in .mdc format.
```

The agent calls `get_rules_as_mdc` and returns the rules with `globs` and `alwaysApply`
fields injected, ready to paste into a `.mdc` file.

---

## Library Structure

```
library/
├── skills/{domain}/{name}/SKILL.md     → skill://{domain}/{name}
├── rules/{domain}/{name}.md            → rule://{domain}/{name}
├── workflows/{name}.md                 → workflow://{name}
├── memory/{name}.md                    → memory://{name}
└── prompts/{name}.md                   → named MCP prompt
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `LIBRARY_PATH` | `./library` | Path to the library directory |
| `LOG_LEVEL` | `info` | Log verbosity |

---

## Tech Stack

- Node.js 18+ (ES modules, no build step)
- `@modelcontextprotocol/sdk` — MCP server framework
- `zod` — tool input validation
- Transport: stdio (local, single-user)
