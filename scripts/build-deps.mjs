#!/usr/bin/env node
/**
 * Builds the workspace packages a package depends on, in dependency order, so that package can be checked from a clean checkout.
 *
 *   node scripts/build-deps.mjs <package-directory>      for example: node scripts/build-deps.mjs ui
 *   node scripts/build-deps.mjs --list <package-directory>   print the order without building
 *
 * Why it exists: some packages publish declarations or compiled files from `dist/` (web-utils, eslint-config, frontend-config, ui), and `npm ci`
 * links the workspace packages but does not build them. A package that imports one of them would otherwise fail to type-check in CI. Each CI
 * workflow runs this before its own checks, so a package is tested against the siblings of the same commit, never against an older published copy.
 */
import { spawnSync } from 'node:child_process'
import { readPackages, references } from './workspace-ranges.mjs'

/**
 * The directories of the packages `start` depends on, transitively, dependencies before dependents.
 * @param {import('./workspace-ranges.mjs').WorkspacePackage[]} packages The workspace packages.
 * @param {string} start The directory name of the package whose dependencies are wanted.
 * @returns {string[]} The directory names, leaves first, `start` itself excluded.
 */
export function buildOrder(packages, start) {
  const byDir = new Map(packages.map((p) => [p.dir, p]))
  if (!byDir.has(start)) throw new Error(`no package in packages/${start}`)
  const edges = references(packages)
  /** @type {string[]} */
  const order = []
  /** @type {Set<string>} */
  const seen = new Set()
  /** Depth-first walk: a package is appended after everything it depends on. */
  const visit = (dir, path) => {
    if (path.includes(dir)) throw new Error(`dependency cycle: ${[...path, dir].join(' -> ')}`)
    if (seen.has(dir)) return
    for (const edge of edges.filter((e) => e.from.dir === dir)) visit(edge.target.dir, [...path, dir])
    seen.add(dir)
    order.push(dir)
  }
  visit(start, [])
  return order.filter((dir) => dir !== start)
}

/** Run as a script (not when imported by the tests). */
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2)
  const listOnly = args[0] === '--list'
  const start = listOnly ? args[1] : args[0]
  if (!start) {
    console.error('usage: node scripts/build-deps.mjs [--list] <package-directory>')
    process.exit(2)
  }
  const root = new URL('..', import.meta.url).pathname
  const packages = readPackages(root)
  const byDir = new Map(packages.map((p) => [p.dir, p]))
  const order = buildOrder(packages, start)
  for (const dir of order) {
    const pkg = byDir.get(dir)
    // A package with no build script publishes its sources as they are (design-tokens, wallet-adapter).
    if (!pkg?.json.scripts?.build) {
      console.log(`${dir}: no build script, nothing to build`)
      continue
    }
    console.log(`${dir}: ${listOnly ? 'would build' : 'building'}`)
    if (listOnly) continue
    const result = spawnSync('npm', ['run', 'build', '-w', pkg.name], { cwd: root, stdio: 'inherit' })
    if (result.status !== 0) process.exit(result.status ?? 1)
  }
}
