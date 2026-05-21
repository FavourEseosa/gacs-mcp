/**
 * @file resources.js
 * Registers all library/ content as MCP Resources.
 * URI schemes: skill://, rule://, workflow://, memory://
 * Called once from index.js at startup.
 */

import { loadAll } from './loader.js'

// Cache loaded content so tools.js can reuse without re-reading disk
let _library = null

/**
 * Returns the loaded library (cached after first call).
 * @returns {Promise<LibraryContent>}
 */
export async function getLibrary() {
  if (!_library) _library = await loadAll()
  return _library
}

/**
 * Registers all library content as MCP Resources on the given server.
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
export async function registerResources(server) {
  try {
    const library = await getLibrary()
    registerSkills(server, library.skills)
    registerRules(server, library.rules)
    registerWorkflows(server, library.workflows)
    registerMemory(server, library.memory)
  } catch (err) {
    throw new Error(`registerResources failed: ${err.message}`)
  }
}

// ---------------------------------------------------------------------------
// Skills — skill://{domain}/{name}  +  skill://{domain}/{name}/ref/{file}
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 * @param {SkillEntry[]} skills
 */
function registerSkills(server, skills) {
  for (const skill of skills) {
    const uri = `skill://${skill.domain}/${skill.name}`
    const resourceName = `skill-${skill.domain}-${skill.name}`

    server.resource(
      resourceName,
      uri,
      {
        mimeType: 'text/markdown',
        description: skill.frontmatter.description || `Skill: ${skill.name}`,
      },
      async () => ({
        contents: [{
          uri,
          mimeType: 'text/markdown',
          text: skill.raw,
        }],
      })
    )

    // Register reference files if present
    for (const ref of skill.references) {
      const refUri = `skill://${skill.domain}/${skill.name}/ref/${ref.file}`
      const refName = `skill-${skill.domain}-${skill.name}-ref-${ref.file}`

      server.resource(
        refName,
        refUri,
        {
          mimeType: 'text/markdown',
          description: ref.frontmatter.description || `Reference: ${ref.file}`,
        },
        async () => ({
          contents: [{
            uri: refUri,
            mimeType: 'text/markdown',
            text: ref.raw,
          }],
        })
      )
    }
  }
}

// ---------------------------------------------------------------------------
// Rules — rule://{domain}/{name}
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 * @param {ContentEntry[]} rules
 */
function registerRules(server, rules) {
  for (const rule of rules) {
    const domain = rule.domain || 'general'
    const uri = `rule://${domain}/${rule.name}`
    const resourceName = `rule-${domain}-${rule.name}`

    server.resource(
      resourceName,
      uri,
      {
        mimeType: 'text/markdown',
        description: rule.frontmatter.description || `Rule: ${rule.name}`,
      },
      async () => ({
        contents: [{
          uri,
          mimeType: 'text/markdown',
          text: rule.raw,
        }],
      })
    )
  }
}

// ---------------------------------------------------------------------------
// Workflows — workflow://{name}
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 * @param {ContentEntry[]} workflows
 */
function registerWorkflows(server, workflows) {
  for (const wf of workflows) {
    const uri = `workflow://${wf.name}`
    const resourceName = `workflow-${wf.name}`

    server.resource(
      resourceName,
      uri,
      {
        mimeType: 'text/markdown',
        description: wf.frontmatter.description || `Workflow: ${wf.name}`,
      },
      async () => ({
        contents: [{
          uri,
          mimeType: 'text/markdown',
          text: wf.raw,
        }],
      })
    )
  }
}

// ---------------------------------------------------------------------------
// Memory — memory://{name}
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 * @param {ContentEntry[]} memory
 */
function registerMemory(server, memory) {
  for (const mem of memory) {
    const uri = `memory://${mem.name}`
    const resourceName = `memory-${mem.name}`

    server.resource(
      resourceName,
      uri,
      {
        mimeType: 'text/markdown',
        description: mem.frontmatter.description || `Memory: ${mem.name}`,
      },
      async () => ({
        contents: [{
          uri,
          mimeType: 'text/markdown',
          text: mem.raw,
        }],
      })
    )
  }
}
