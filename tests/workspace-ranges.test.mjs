/**
 * Tests for the workspace range rules (`scripts/workspace-ranges.mjs`): the range forms, the stale-pin problem report and the bump plan.
 * Run with `npm run test:scripts` (node's built-in test runner; no dependencies).
 */
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { applyBumps, plannedBumps, problems, readPackages, satisfies } from '../scripts/workspace-ranges.mjs'

/**
 * Build a throwaway repository root with the given packages.
 * @param {Record<string, object>} packages Directory name to package.json contents.
 * @returns {string} The root.
 */
function fixture(packages) {
  const root = mkdtempSync(join(tmpdir(), 'ranges-'))
  for (const [dir, json] of Object.entries(packages)) {
    mkdirSync(join(root, 'packages', dir), { recursive: true })
    writeFileSync(join(root, 'packages', dir, 'package.json'), JSON.stringify(json, null, 2))
  }
  return root
}

test('caret on 0.0.x admits exactly one version', () => {
  assert.equal(satisfies('0.0.9', '^0.0.9'), true)
  assert.equal(satisfies('0.0.10', '^0.0.9'), false)
})

test('caret on 0.y.z keeps the minor; caret on x.y.z keeps the major', () => {
  assert.equal(satisfies('0.1.52', '^0.1.51'), true)
  assert.equal(satisfies('0.2.0', '^0.1.51'), false)
  assert.equal(satisfies('1.4.0', '^1.2.0'), true)
  assert.equal(satisfies('2.0.0', '^1.2.0'), false)
})

test('tilde, exact and >= forms; anything else is reported as unreadable', () => {
  assert.equal(satisfies('1.2.9', '~1.2.3'), true)
  assert.equal(satisfies('1.3.0', '~1.2.3'), false)
  assert.equal(satisfies('1.2.3', '1.2.3'), true)
  assert.equal(satisfies('2.0.0', '>=1.0.0'), true)
  assert.equal(satisfies('1.0.0', '^1.0.0 || ^2.0.0'), null)
})

test('a range that excludes the version in the tree is a problem; a satisfied one is not', () => {
  const root = fixture({
    base: { name: '@x/base', version: '0.0.10' },
    top: { name: '@x/top', version: '0.0.1', dependencies: { '@x/base': '^0.0.9' }, devDependencies: { '@other/pkg': '^1.0.0' } },
  })
  const found = problems(readPackages(root))
  assert.equal(found.length, 1)
  assert.match(found[0], /@x\/top dependencies: "\^0\.0\.9" excludes @x\/base 0\.0\.10/)
})

test('the bump plan keeps the prefix, ignores exact ranges and rewrites the files', () => {
  const root = fixture({
    base: { name: '@x/base', version: '0.1.5' },
    top: { name: '@x/top', version: '0.0.1', dependencies: { '@x/base': '~0.1.2' }, peerDependencies: { '@x/base': '^0.1.2' } },
    pinned: { name: '@x/pinned', version: '0.0.1', dependencies: { '@x/base': '0.1.2' } },
  })
  const bumps = plannedBumps(readPackages(root))
  assert.deepEqual(bumps.map((b) => [b.from.name, b.field, b.to_range]), [
    ['@x/top', 'dependencies', '~0.1.5'],
    ['@x/top', 'peerDependencies', '^0.1.5'],
  ])
  assert.equal(applyBumps(bumps), 1)
  const written = JSON.parse(readFileSync(join(root, 'packages/top/package.json'), 'utf8'))
  assert.equal(written.dependencies['@x/base'], '~0.1.5')
  // After the rewrite the tree is consistent for the ranges that were rewritten.
  assert.deepEqual(plannedBumps(readPackages(root)), [])
})
