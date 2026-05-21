import { readFileSync, readdirSync, statSync } from 'fs'
import { join, extname } from 'path'

const patterns = [
  { name: 'Stripe secret', regex: /sk_(live|test)_[A-Za-z0-9]{24,}/g },
  { name: 'Bearer token', regex: /Bearer\s+[A-Za-z0-9\-\._~\+\/]+=*/g },
  { name: 'GitHub token', regex: /gh[pousr]_?[A-Za-z0-9]{36,}/g },
  { name: 'AWS access key', regex: /AKIA[0-9A-Z]{16}/g },
  { name: 'Slack token', regex: /xox[baprs]-[A-Za-z0-9-]+/g },
  { name: 'JWT-like string', regex: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g },
  { name: 'Public secret prefix', regex: /(?:NEXT_PUBLIC_|VITE_|REACT_APP_)[A-Za-z0-9_]+/g },
]

const includedExtensions = new Set(['.js', '.ts', '.md', '.env', '.json', '.yaml', '.yml', '.sh', '.txt'])

function scanDir(dir) {
  const findings = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    const stat = statSync(path)
    if (stat.isDirectory()) {
      if (name === 'node_modules' || name === '.git') continue
      findings.push(...scanDir(path))
      continue
    }

    const ext = extname(name) || name
    if (!includedExtensions.has(ext) && !includedExtensions.has(name)) continue

    let content
    try {
      content = readFileSync(path, 'utf8')
    } catch {
      continue
    }

    for (const pattern of patterns) {
      const match = content.match(pattern.regex)
      if (match) {
        findings.push({ file: path, type: pattern.name, matches: Array.from(new Set(match)).slice(0, 5) })
      }
    }
  }
  return findings
}

function main() {
  const repoRoot = process.cwd()
  const issues = scanDir(repoRoot)

  console.log('AI Security Audit: secret scan results')
  console.log('Repository root:', repoRoot)
  console.log('Checked file extensions:', Array.from(includedExtensions).join(', '))
  console.log('')

  if (!issues.length) {
    console.log('No suspicious secrets or public prefix leaks detected in scanned files.')
    return
  }

  for (const issue of issues) {
    console.log('---')
    console.log('File:', issue.file)
    console.log('Issue:', issue.type)
    console.log('Examples:', issue.matches.join(', '))
  }
  console.log('')
  console.log('Review the listed files and remove any hardcoded secrets or public prefixes from server-only config.')
}

main()
