---
trigger: always_on
description: JavaScript conventions for all files in src/
---

# Code Style — src/

## Module System

- Use ES modules exclusively. `import`/`export`, never `require`.
- All files must be valid under `"type": "module"` in `package.json`.
- Use `.js` extensions in all import paths: `import { x } from './loader.js'`

## File Structure

Each `src/` file follows this order:

```
1. Imports
2. Constants (if any)
3. Exported functions
4. Internal helper functions
5. No default exports — named exports only
```

## Naming

- **Files:** `kebab-case.js`
- **Functions:** `camelCase`
- **Constants:** `SCREAMING_SNAKE_CASE`
- **MCP tool names:** `kebab-case` strings (MCP protocol convention)

## Functions

- All exported functions must have a JSDoc comment block.
- Keep functions under 40 lines. Extract helpers if longer.
- No nested callbacks. Use `async/await` throughout.
- Always handle errors with `try/catch`. Never let unhandled rejections propagate.

```js
/**
 * Loads all skill packages from library/skills.
 * @returns {Promise<SkillPackage[]>}
 */
export async function loadSkills() {
  try {
    // ...
  } catch (error) {
    throw new Error(`loadSkills failed: ${error.message}`);
  }
}
```

## Error Handling

- Wrap all filesystem operations in `try/catch`.
- Throw descriptive errors: `throw new Error('loadSkills: path not found: ' + p)`.
- MCP tool errors must use `McpError` with the appropriate `ErrorCode`.

## Comments

- Comment the *why*, not the *what*.
- Every exported function has JSDoc.
- No commented-out code in commits.

## Formatting

- 2-space indentation.
- Single quotes for strings.
- Trailing commas in multi-line arrays and objects.
- No semicolons at end of lines (optional but consistent — pick one and keep it).

## File Length

- Hard cap: 300 lines per file.
- If approaching limit, split into a helper module.

## Forbidden

- `console.log` in production code. Use `console.error` for server diagnostics only (stdio servers write logs to stderr, never stdout).
- `process.exit()` outside of `index.js`.
- Synchronous filesystem calls (`readFileSync`) except in `loader.js` startup phase.