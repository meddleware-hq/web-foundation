/**
 * Tests for the dependency build order (scripts/build-deps.mjs): dependencies come first, `start` is excluded, a cycle is an error.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildOrder } from '../scripts/build-deps.mjs'

/** A package as `readPackages` returns it, with the given dependencies. */
const pkg = (dir, deps = {}) => ({ dir, file: `${dir}/package.json`, name: `@x/${dir}`, version: '1.0.0', json: { dependencies: Object.fromEntries(Object.keys(deps).map((d) => [`@x/${d}`, '^1.0.0'])) } })

test('dependencies are built before their dependents and the package itself is left out', () => {
  const packages = [pkg('a'), pkg('b', { a: 1 }), pkg('c', { a: 1, b: 1 }), pkg('d')]
  assert.deepEqual(buildOrder(packages, 'c'), ['a', 'b'])
})

test('a package with no workspace dependencies has nothing to build first', () => {
  assert.deepEqual(buildOrder([pkg('a'), pkg('b', { a: 1 })], 'a'), [])
})

test('an unknown package is an error', () => {
  assert.throws(() => buildOrder([pkg('a')], 'zzz'), /no package in packages\/zzz/)
})

test('a dependency cycle is an error rather than a loop', () => {
  assert.throws(() => buildOrder([pkg('a', { b: 1 }), pkg('b', { a: 1 })], 'a'), /dependency cycle/)
})
