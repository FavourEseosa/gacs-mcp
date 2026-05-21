/**
 * @file index.js
 * GACS MCP Server — entry point.
 * Wires McpServer, registers all primitives, and starts StdioServerTransport.
 * Run with: node src/index.js
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { registerResources } from './resources.js'
import { registerTools } from './tools.js'
import { registerPrompts } from './prompts.js'

const server = new McpServer(
  { name: 'gacs-mcp', version: '1.0.0' },
  {
    capabilities: { tools: {}, resources: {}, prompts: {} },
    instructions:
      'GACS provides global skills, rules, workflows, memory, and prompts. ' +
      'Call list_skills to discover available capabilities. ' +
      'Call get_my_context to load persistent context about the user. ' +
      'Call search_library to find content by keyword.',
  }
)

try {
  await registerResources(server)
  registerTools(server)
  await registerPrompts(server)
} catch (err) {
  console.error('[gacs-mcp] Fatal error during startup:', err.message)
  process.exit(1)
}

const transport = new StdioServerTransport()
await server.connect(transport)
console.error('[gacs-mcp] GACS MCP server running')
