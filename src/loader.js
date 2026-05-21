/**
 * @file loader.js
 * Filesystem engine for GACS. Reads library/ at startup and returns
 * structured objects consumed by resources.js, tools.js, and prompts.js.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'fs'
import { join, relative, basename, extname } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

// ---------------------------------------------------------------------------
// .env loader — native Node.js, no dotenv dependency
// ---------------------------------------------------------------------------

/**
 * Parses a .env file into process.env. Silently skips missing file.
 * @param {string} envPath - Absolute path to .env file
 */
function loadEnv(envPath) {
  if (!existsSync(envPath)) return
  const lines = readFileSync(envPath, 'utf8').split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim()
    if (!process.env[key]) process.env[key] = val
  }
}

loadEnv(join(__dirname, '..', '.env'))

const LIBRARY_PATH = join(__dirname, '..', process.env.LIBRARY_PATH || './library')

// ---------------------------------------------------------------------------
// YAML frontmatter parser — lightweight, no external dependency
// ---------------------------------------------------------------------------

/**
 * Extracts YAML frontmatter and body from a markdown string.
 * @param {string} content
 * @returns {{ frontmatter: Record<string, any>, body: string }}
 */
function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/m)
  if (!match) return { frontmatter: {}, body: content }
  const body = match[2] || ''
  const fm = {}
  for (const line of match[1].split('\n')) {
    const colonIdx = line.indexOf(':')
    if (colonIdx === -1) continue
    const key = line.slice(0, colonIdx).trim()
    const val = line.slice(colonIdx + 1).trim()
    // Handle simple arrays: [a, b, c]
    if (val.startsWith('[') && val.endsWith(']')) {
      fm[key] = val.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean)
    } else if (val === 'true') {
      fm[key] = true
    } else if (val === 'false') {
      fm[key] = false
    } else {
      fm[key] = val
    }
  }
  return { frontmatter: fm, body }
}

// ---------------------------------------------------------------------------
// Loaders per content type
// ---------------------------------------------------------------------------

/**
 * Reads a file safely. Returns null and logs warning on error.
 * @param {string} filePath
 * @returns {string|null}
 */
function readFileSafe(filePath) {
  try {
    return readFileSync(filePath, 'utf8')
  } catch (err) {
    console.error(`[loader] Warning: could not read ${filePath}: ${err.message}`)
    return null
  }
}

/**
 * Scans library/skills/ for directories containing SKILL.md.
 * Also discovers references/ subdirectories.
 * @returns {SkillEntry[]}
 */
function loadSkills() {
  const skillsDir = join(LIBRARY_PATH, 'skills')
  if (!existsSync(skillsDir)) return []

  const skills = []
  const domains = readdirSync(skillsDir).filter(d =>
    statSync(join(skillsDir, d)).isDirectory()
  )

  for (const domain of domains) {
    const domainPath = join(skillsDir, domain)
    const names = readdirSync(domainPath).filter(d =>
      statSync(join(domainPath, d)).isDirectory()
    )

    for (const name of names) {
      const skillPath = join(domainPath, name)
      const skillMdPath = join(skillPath, 'SKILL.md')
      if (!existsSync(skillMdPath)) {
        console.error(`[loader] Warning: ${skillPath} has no SKILL.md — skipped`)
        continue
      }

      const content = readFileSafe(skillMdPath)
      if (!content) continue
      const { frontmatter, body } = parseFrontmatter(content)

      // Discover reference files
      const references = []
      const refsDir = join(skillPath, 'references')
      if (existsSync(refsDir)) {
        const refFiles = readdirSync(refsDir).filter(f => extname(f) === '.md')
        for (const rf of refFiles) {
          const refContent = readFileSafe(join(refsDir, rf))
          if (!refContent) continue
          const { frontmatter: rfm, body: rbody } = parseFrontmatter(refContent)
          references.push({
            file: basename(rf, '.md'),
            filename: rf,
            frontmatter: rfm,
            body: rbody,
            raw: refContent,
          })
        }
      }

      skills.push({ domain, name, frontmatter, body, raw: content, references })
    }
  }
  return skills
}

/**
 * Loads flat .md files from a library subdirectory (rules, workflows, memory, prompts).
 * Supports one level of domain subdirectory for rules.
 * @param {string} subdir - e.g. 'rules', 'workflows', 'memory', 'prompts'
 * @returns {ContentEntry[]}
 */
function loadFlatContent(subdir) {
  const dir = join(LIBRARY_PATH, subdir)
  if (!existsSync(dir)) return []

  const entries = []

  function scanDir(currentDir, domain) {
    const items = readdirSync(currentDir)
    for (const item of items) {
      const itemPath = join(currentDir, item)
      const stat = statSync(itemPath)
      if (stat.isDirectory()) {
        // One level of domain subfolder (used by rules)
        scanDir(itemPath, item)
      } else if (extname(item) === '.md') {
        const content = readFileSafe(itemPath)
        if (!content) continue
        const { frontmatter, body } = parseFrontmatter(content)
        const name = basename(item, '.md')
        entries.push({ domain: domain || null, name, frontmatter, body, raw: content })
      }
    }
  }

  scanDir(dir, null)
  return entries
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Loads all library content and returns a structured object.
 * @returns {Promise<LibraryContent>}
 */
export async function loadAll() {
  try {
    return {
      skills: loadSkills(),
      rules: loadFlatContent('rules'),
      workflows: loadFlatContent('workflows'),
      memory: loadFlatContent('memory'),
      prompts: loadFlatContent('prompts'),
    }
  } catch (err) {
    throw new Error(`loadAll failed: ${err.message}`)
  }
}

export { LIBRARY_PATH }
