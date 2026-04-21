#!/usr/bin/env node
/**
 * Geeklego Token Validator
 *
 * Reads design-system/geeklego.css and checks that every var(--name)
 * reference has a corresponding --name: declaration somewhere in the file.
 *
 * Usage:
 *   npm run validate-tokens
 *
 * Exits 0 if all references are valid, 1 if broken refs are found.
 */

import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const cssPath = resolve(__dirname, '../design-system/geeklego.css')

export function validateCssTokens(css: string): {
  definedCount: number
  broken: Array<{ name: string; line: number }>
} {
  // Collect all defined token names (--name: declarations)
  const defined = new Set<string>()
  const defineRegex = /--([\w-]+)\s*:/g
  let match: RegExpExecArray | null
  while ((match = defineRegex.exec(css)) !== null) {
    defined.add(match[1])
  }

  // Collect all var(--name) references, report first occurrence of each broken one
  const broken: Array<{ name: string; line: number }> = []
  const reported = new Set<string>()
  const lines = css.split('\n')
  lines.forEach((line, i) => {
    const varRegex = /var\(--([\w-]+)\)/g
    let m: RegExpExecArray | null
    while ((m = varRegex.exec(line)) !== null) {
      const name = m[1]
      if (!defined.has(name) && !reported.has(name)) {
        broken.push({ name, line: i + 1 })
        reported.add(name)
      }
    }
  })

  return { definedCount: defined.size, broken }
}

// Run when executed directly
try {
  const css = readFileSync(cssPath, 'utf-8')
  const { definedCount, broken } = validateCssTokens(css)

  console.log('\nGeeklego Token Validator')
  console.log('─────────────────────────')
  console.log(`Defined tokens : ${definedCount}`)

  if (broken.length === 0) {
    console.log('✓  All token references are valid.\n')
    process.exit(0)
  } else {
    console.log(`\n✕  ${broken.length} broken reference(s) found:\n`)
    broken.forEach(({ name, line }) => {
      console.log(`   var(--${name})   (first seen: line ${line})`)
    })
    console.log(
      '\nFix: update the component token block in design-system/geeklego.css\n' +
      'to reference the correct semantic token names.\n'
    )
    process.exit(1)
  }
} catch (err) {
  console.error('Error reading CSS file:', err)
  process.exit(1)
}
