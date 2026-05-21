---
title: Common GACS Server Errors
description: Known error messages and their fixes
---

# Common GACS Server Errors

## Server Startup Errors

**`Cannot find package '@modelcontextprotocol/sdk'`**
Run `npm install`. The `node_modules/` directory is missing or corrupted.

**`SyntaxError: Cannot use import statement`**
`package.json` is missing `"type": "module"`. Add it and restart.

**`ERR_MODULE_NOT_FOUND` on a local import**
Import path is missing the `.js` extension. Change `from './loader'` to `from './loader.js'`.

**`ENOENT: no such file or directory, scandir 'library/'`**
The `library/` directory does not exist. Create it with the required subdirectories.

---

## Inspector Connection Errors

**Inspector shows "Could not connect"**
The server is not starting. Run `node src/index.js` directly to see the error.

**Inspector connects but shows no resources**
`resources.js` is either not imported in `index.js`, or `registerResources(server)` is not being called.

---

## Resource Errors

**URI appears in ListResources but ReadResource returns empty**
The file exists but may be empty, or `loader.js` is reading the wrong property. Check the return value of the file read in `loader.js` with a temporary `console.error`.

**Skill directory exists but URI missing from ListResources**
`SKILL.md` is missing from the directory. The loader identifies skills by the presence of `SKILL.md`, not the directory itself.

**Reference sub-URIs not appearing**
The `references` field in `SKILL.md` frontmatter is empty or the files listed don't exist at the stated paths.

---

## Tool Errors

**Tool returns `McpError: InternalError`**
Read the error message string — it should contain the function name and the underlying error. Add `console.error` inside the catch block to get the full stack trace.

**`get_rules_as_mdc` returns rules without frontmatter**
The rule file is missing `globs` or `alwaysApply` fields. The converter uses empty string defaults for missing fields, so the frontmatter block will exist but be incomplete. Add the fields to the rule file.

---

## Agent Connection Errors

**Claude Desktop: server indicator missing after restart**
The config file has a JSON syntax error. Validate at jsonlint.com. Even a single trailing comma breaks it.

**Cursor: "Server failed to start"**
Usually a PATH issue. Replace `"command": "node"` with the absolute path: `"command": "/usr/local/bin/node"` (or wherever `which node` points).

**All agents: server disconnects after a few seconds**
A `console.log` in `src/` is corrupting the stdio stream. Search all files for `console.log` and replace with `console.error`.
