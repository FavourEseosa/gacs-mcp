/**
 * @file tools.js
 * Registers all MCP Tools on the GACS server.
 * Tools are model-controlled queries and transformations over library/ content.
 * Called once from index.js at startup.
 */

import { z } from 'zod'
import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js'
import { getLibrary } from './resources.js'

/**
 * Registers all GACS tools on the server.
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
export function registerTools(server) {
  registerListSkills(server)
  registerListRules(server)
  registerListWorkflows(server)
  registerListPrompts(server)
  registerGetMyContext(server)
  registerSearchLibrary(server)
  registerGetRulesAsMdc(server)
}

// ---------------------------------------------------------------------------
// list_skills
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
function registerListSkills(server) {
  server.tool(
    'list_skills',
    'Lists all available skills in the GACS library. Returns skill URIs, titles, and descriptions. ' +
    'Call this first to discover what capabilities are available. Filter by domain to narrow results.',
    {
      domain: z.string().optional().describe(
        'Filter by domain name, e.g. "development". Omit to list all skills.'
      ),
    },
    async ({ domain }) => {
      try {
        const library = await getLibrary()
        let skills = library.skills
        if (domain) {
          skills = skills.filter(s => s.domain === domain)
        }
        if (skills.length === 0) {
          return { content: [{ type: 'text', text: `No skills found${domain ? ` in domain "${domain}"` : ''}.` }] }
        }
        const lines = skills.map(s =>
          `skill://${s.domain}/${s.name}\n  Title: ${s.frontmatter.title || s.name}\n  ${s.frontmatter.description || ''}`
        )
        return { content: [{ type: 'text', text: lines.join('\n\n') }] }
      } catch (err) {
        throw new McpError(ErrorCode.InternalError, `list_skills failed: ${err.message}`)
      }
    }
  )
}

// ---------------------------------------------------------------------------
// list_rules
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
function registerListRules(server) {
  server.tool(
    'list_rules',
    'Lists all behavioural rules in the GACS library. Returns rule URIs, titles, and descriptions. ' +
    'Use this to discover rules before applying them. Filter by domain (e.g. "git", "general", "security").',
    {
      domain: z.string().optional().describe(
        'Filter by rule domain, e.g. "git". Omit to list all rules.'
      ),
    },
    async ({ domain }) => {
      try {
        const library = await getLibrary()
        let rules = library.rules
        if (domain) {
          rules = rules.filter(r => (r.domain || 'general') === domain)
        }
        if (rules.length === 0) {
          return { content: [{ type: 'text', text: `No rules found${domain ? ` in domain "${domain}"` : ''}.` }] }
        }
        const lines = rules.map(r => {
          const d = r.domain || 'general'
          return `rule://${d}/${r.name}\n  Title: ${r.frontmatter.title || r.name}\n  ${r.frontmatter.description || ''}`
        })
        return { content: [{ type: 'text', text: lines.join('\n\n') }] }
      } catch (err) {
        throw new McpError(ErrorCode.InternalError, `list_rules failed: ${err.message}`)
      }
    }
  )
}

// ---------------------------------------------------------------------------
// list_workflows
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
function registerListWorkflows(server) {
  server.tool(
    'list_workflows',
    'Lists all available workflows in the GACS library. Returns workflow URIs, titles, and descriptions. ' +
    'Use this to discover multi-step processes available to guide a task.',
    {},
    async () => {
      try {
        const library = await getLibrary()
        if (library.workflows.length === 0) {
          return { content: [{ type: 'text', text: 'No workflows found in library/workflows/.' }] }
        }
        const lines = library.workflows.map(wf =>
          `workflow://${wf.name}\n  Title: ${wf.frontmatter.title || wf.name}\n  ${wf.frontmatter.description || ''}`
        )
        return { content: [{ type: 'text', text: lines.join('\n\n') }] }
      } catch (err) {
        throw new McpError(ErrorCode.InternalError, `list_workflows failed: ${err.message}`)
      }
    }
  )
}

// ---------------------------------------------------------------------------
// list_prompts
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
function registerListPrompts(server) {
  server.tool(
    'list_prompts',
    'Lists all available prompt templates in the GACS library. Returns prompt names, titles, and descriptions. ' +
    'Use this to discover prompts before invoking them by name.',
    {},
    async () => {
      try {
        const library = await getLibrary()
        if (library.prompts.length === 0) {
          return { content: [{ type: 'text', text: 'No prompts found in library/prompts/.' }] }
        }
        const lines = library.prompts.map(p =>
          `${p.name}\n  Title: ${p.frontmatter.title || p.name}\n  ${p.frontmatter.description || ''}`
        )
        return { content: [{ type: 'text', text: lines.join('\n\n') }] }
      } catch (err) {
        throw new McpError(ErrorCode.InternalError, `list_prompts failed: ${err.message}`)
      }
    }
  )
}

// ---------------------------------------------------------------------------
// get_my_context
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
function registerGetMyContext(server) {
  server.tool(
    'get_my_context',
    'Returns all memory files from the GACS library concatenated into a single response. ' +
    'Call this at the start of a session to load persistent context about the user — their role, ' +
    'stack preferences, and working style.',
    {},
    async () => {
      try {
        const library = await getLibrary()
        if (library.memory.length === 0) {
          return { content: [{ type: 'text', text: 'No memory files found in library/memory/.' }] }
        }
        const sections = library.memory.map(m =>
          `# ${m.frontmatter.title || m.name}\n\n${m.body.trim()}`
        )
        return { content: [{ type: 'text', text: sections.join('\n\n---\n\n') }] }
      } catch (err) {
        throw new McpError(ErrorCode.InternalError, `get_my_context failed: ${err.message}`)
      }
    }
  )
}

// ---------------------------------------------------------------------------
// search_library
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
function registerSearchLibrary(server) {
  server.tool(
    'search_library',
    'Keyword search across all GACS library content — skills, rules, workflows, memory, and prompts. ' +
    'Returns matching URIs with a snippet of the matched content. Case-insensitive.',
    {
      query: z.string().describe('The keyword or phrase to search for across all library content.'),
    },
    async ({ query }) => {
      try {
        const library = await getLibrary()
        const term = query.toLowerCase()
        const results = []

        for (const skill of library.skills) {
          if (matchesQuery(skill.raw, term)) {
            results.push(formatResult(`skill://${skill.domain}/${skill.name}`, skill.raw, term))
          }
          for (const ref of skill.references) {
            if (matchesQuery(ref.raw, term)) {
              results.push(formatResult(`skill://${skill.domain}/${skill.name}/ref/${ref.file}`, ref.raw, term))
            }
          }
        }

        for (const rule of library.rules) {
          if (matchesQuery(rule.raw, term)) {
            const d = rule.domain || 'general'
            results.push(formatResult(`rule://${d}/${rule.name}`, rule.raw, term))
          }
        }

        for (const wf of library.workflows) {
          if (matchesQuery(wf.raw, term)) {
            results.push(formatResult(`workflow://${wf.name}`, wf.raw, term))
          }
        }

        for (const mem of library.memory) {
          if (matchesQuery(mem.raw, term)) {
            results.push(formatResult(`memory://${mem.name}`, mem.raw, term))
          }
        }

        if (results.length === 0) {
          return { content: [{ type: 'text', text: `No results found for "${query}".` }] }
        }

        return { content: [{ type: 'text', text: results.join('\n\n') }] }
      } catch (err) {
        throw new McpError(ErrorCode.InternalError, `search_library failed: ${err.message}`)
      }
    }
  )
}

/**
 * Returns true if content contains the search term.
 * @param {string} content
 * @param {string} term - Already lowercased
 * @returns {boolean}
 */
function matchesQuery(content, term) {
  return content.toLowerCase().includes(term)
}

/**
 * Formats a search result with URI and a context snippet.
 * @param {string} uri
 * @param {string} content
 * @param {string} term
 * @returns {string}
 */
function formatResult(uri, content, term) {
  const idx = content.toLowerCase().indexOf(term)
  const start = Math.max(0, idx - 60)
  const end = Math.min(content.length, idx + term.length + 60)
  const snippet = content.slice(start, end).replace(/\n/g, ' ').trim()
  return `${uri}\n  ...${snippet}...`
}

// ---------------------------------------------------------------------------
// get_rules_as_mdc
// ---------------------------------------------------------------------------

/**
 * @param {import('@modelcontextprotocol/sdk/server/mcp.js').McpServer} server
 */
function registerGetRulesAsMdc(server) {
  server.tool(
    'get_rules_as_mdc',
    'Returns rules formatted as Cursor .mdc files — with globs and alwaysApply frontmatter fields ' +
    'injected. Use this when configuring Cursor rule files from GACS library content.',
    {
      domain: z.string().optional().describe(
        'Filter by rule domain to return only matching rules. Omit to return all rules.'
      ),
    },
    async ({ domain }) => {
      try {
        const library = await getLibrary()
        let rules = library.rules
        if (domain) {
          rules = rules.filter(r => (r.domain || 'general') === domain)
        }
        if (rules.length === 0) {
          return { content: [{ type: 'text', text: `No rules found${domain ? ` in domain "${domain}"` : ''}.` }] }
        }

        const mdcBlocks = rules.map(r => buildMdc(r))
        return { content: [{ type: 'text', text: mdcBlocks.join('\n\n---\n\n') }] }
      } catch (err) {
        throw new McpError(ErrorCode.InternalError, `get_rules_as_mdc failed: ${err.message}`)
      }
    }
  )
}

/**
 * Converts a rule entry to Cursor .mdc format with injected globs/alwaysApply.
 * @param {ContentEntry} rule
 * @returns {string}
 */
function buildMdc(rule) {
  const globs = rule.frontmatter.globs || ''
  const alwaysApply = rule.frontmatter.alwaysApply === true || rule.frontmatter.alwaysApply === 'true'
  const mdcHeader = `---\nglobs: ${globs}\nalwaysApply: ${alwaysApply}\n---`
  return `${mdcHeader}\n\n${rule.body.trim()}`
}
