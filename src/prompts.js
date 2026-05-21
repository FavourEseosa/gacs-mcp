/**
 * @file prompts.js
 * Registers all prompt templates from library/prompts/ as MCP Prompts.
 * Called once from index.js at startup.
 */

import { getLibrary } from './resources.js'

/**
 * Registers all prompt files as named MCP Prompts on the server.
 * Supports {{argument}} interpolation if frontmatter declares `arguments`.
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
export async function registerPrompts(server) {
  try {
    const library = await getLibrary()

    for (const prompt of library.prompts) {
      registerPrompt(server, prompt)
    }
  } catch (err) {
    throw new Error(`registerPrompts failed: ${err.message}`)
  }
}

/**
 * Registers a single prompt file as an MCP Prompt.
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 * @param {ContentEntry} prompt
 */
function registerPrompt(server, prompt) {
  const name = prompt.name
  const description = prompt.frontmatter.description || `Prompt: ${name}`

  // Build argument list from frontmatter if present
  const args = buildPromptArgs(prompt.frontmatter)

  server.prompt(
    name,
    description,
    args,
    async (argValues) => {
      const text = interpolate(prompt.body, argValues)
      return {
        messages: [{
          role: 'user',
          content: { type: 'text', text: text.trim() },
        }],
      }
    }
  )
}

/**
 * Parses frontmatter `arguments` array into MCP prompt argument descriptors.
 * Frontmatter format:
 *   arguments:
 *     - name: arg_name
 *       description: What this arg is
 *       required: true
 * Our simple parser produces a flat object, so we handle the array differently.
 * @param {Record<string, any>} frontmatter
 * @returns {Array<{name: string, description: string, required: boolean}>}
 */
function buildPromptArgs(frontmatter) {
  // The simple frontmatter parser stores arguments as a string if present.
  // For now return empty — full YAML multi-line array parsing is out of scope
  // for the initial implementation. Prompts with arguments should use the
  // body directly; interpolation still works if args are passed by the agent.
  return []
}

/**
 * Replaces {{key}} placeholders in a template with provided values.
 * @param {string} template
 * @param {Record<string, string>} values
 * @returns {string}
 */
function interpolate(template, values) {
  if (!values || typeof values !== 'object') return template
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? `{{${key}}}`)
}
