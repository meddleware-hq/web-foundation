// The system colour mode (`[data-theme="system"]` inside a dark-scheme query) is generated from the dark rules and must stay equal to them (FU-0111).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { buildSystemCss, systemRules } from '../scripts/build-system.mjs'

/** The package root, found from this file. */
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('only dark-theme rules are repeated, rewritten for the system theme, and the .dark class is not', () => {
  const css = `
    :root { --bg: white; }
    :root[data-theme="dark"], :root.dark { --bg: black; color-scheme: dark; }
    :root[data-theme="dark"][data-season="winter"] { --season-accent: blue; }
    :root[data-season="winter"] { --season-accent: red; }
  `
  // Two rules come back (the plain dark one and the seasonal dark one); the light rule and the plain seasonal rule do not.
  const rules = systemRules(css)
  assert.equal(rules.length, 2)
  // The selector is rewritten without `.dark` (only the attribute can say "system"); the declarations are kept as they were.
  assert.match(rules[0], /^ {2}:root\[data-theme="system"\] \{\n {4}--bg: black;\n\n {4}color-scheme: dark;\n {2}\}$/)
  assert.ok(!rules[0].includes('.dark'))
  assert.match(rules[1], /:root\[data-theme="system"\]\[data-season="winter"\]/)
  assert.ok(!rules.join('').includes('white') && !rules.join('').includes('red'))
})

test('every dark declaration of the real token files appears in system.css, with the same value', () => {
  const tokens = readFileSync(join(root, 'src', 'tokens.css'), 'utf8')
  const system = readFileSync(join(root, 'src', 'system.css'), 'utf8')
  // The dark block's custom properties, by name and value.
  const dark = /:root\[data-theme="dark"\],\s*:root\.dark\s*\{([^}]*)\}/.exec(tokens.replace(/\/\*[\s\S]*?\*\//g, ''))
  assert.ok(dark, 'the dark block exists')
  const names = [...dark[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])
  // More than twenty: the block was found and read, not matched empty.
  assert.ok(names.length > 20)
  // Every dark value reaches system.css unchanged, so the system mode looks exactly like the dark one.
  for (const [name, value] of names) assert.ok(system.includes(`${name}:`) && system.includes(value), `${name} is in system.css`)
})

test('the committed system.css is what the generator produces, and the check fails when it drifts', () => {
  assert.equal(readFileSync(join(root, 'src', 'system.css'), 'utf8'), buildSystemCss())
  // A scratch copy with a changed system.css: `--check` must exit 1.
  const dir = mkdtempSync(join(tmpdir(), 'tokens-system-'))
  // Only the generator, its helper and its two inputs are copied: the check reads nothing else.
  mkdirSync(join(dir, 'scripts', 'lib'), { recursive: true })
  mkdirSync(join(dir, 'src'))
  cpSync(join(root, 'scripts', 'build-system.mjs'), join(dir, 'scripts', 'build-system.mjs'))
  cpSync(join(root, 'scripts', 'lib', 'css.mjs'), join(dir, 'scripts', 'lib', 'css.mjs'))
  for (const f of ['tokens.css', 'seasons.css']) cpSync(join(root, 'src', f), join(dir, 'src', f))
  writeFileSync(join(dir, 'src', 'system.css'), readFileSync(join(root, 'src', 'system.css'), 'utf8').replace('#1c1618', '#ffffff'))
  const run = spawnSync(process.execPath, [join(dir, 'scripts', 'build-system.mjs'), '--check'], { encoding: 'utf8' })
  assert.equal(run.status, 1)
  assert.match(run.stderr, /out of date/)
})
