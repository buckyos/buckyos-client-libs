// Both the Desktop and the BuckyOS App use this package: it may import only `buckyos` and its own files (relative,
// with the extension), and holds nothing of either host (src/channel.ts).
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, test } from 'vitest'

const root = new URL('../src/', import.meta.url)
const IMPORTS = /(?:^|[\s;])(?:import|export)\b[^'"]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*\(?\s*['"]([^'"]+)['"]/g

test('the sources import only the buckyos package and their own files', () => {
  const problems: string[] = []
  const names = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => pathToFileURL(join(entry.parentPath, entry.name)))
  expect(names.length).toBeGreaterThan(30)
  for (const url of names) {
    const name = url.pathname.slice(root.pathname.length)
    if (!name.endsWith('.ts')) {
      if (!name.endsWith('.css')) problems.push(`${name}: only .ts and .css files`)
      continue
    }
    const source = readFileSync(url, 'utf8')
    for (const [, from, bare] of source.matchAll(IMPORTS)) {
      const specifier = from ?? bare
      if (specifier === 'buckyos' || specifier.startsWith('buckyos/')) continue
      const target = new URL(specifier, url)
      if (!/^\.\.?\//.test(specifier) || !specifier.endsWith('.ts')) problems.push(`${name}: import '${specifier}'`)
      else if (!target.pathname.startsWith(root.pathname)) problems.push(`${name}: import '${specifier}' leaves src`)
    }
    if (/\bimport\.meta\.env\b/.test(source)) problems.push(`${name}: import.meta.env`)
    if (/import\s*\{[^}]*\bbuckyos\b[^}]*\}\s*from\s*['"]buckyos['"]/.test(source)) problems.push(`${name}: the SDK's global runtime`)
    if (/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(source)) problems.push(`${name}: browser storage`)
  }
  expect(problems).toEqual([])
})

test('the design tokens are plain CSS', () => {
  const source = readFileSync(new URL('tokens.css', root), 'utf8')
  expect(/@(?:tailwind|apply|layer|config|screen|import)\b/.exec(source)?.[0]).toBeUndefined()
})
