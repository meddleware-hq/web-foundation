#!/usr/bin/env node
/**
 * Moves every workspace range to the version that is in the tree.
 *
 *   node scripts/bump-workspace-ranges.mjs          rewrite the package.json files and print what changed
 *   node scripts/bump-workspace-ranges.mjs --dry    print what would change and write nothing
 *
 * Use it after changing a package's version: it keeps each range's prefix (`^` or `~`) and sets the target's current version. Then run
 * `npm install --package-lock-only --ignore-scripts` so the lockfile follows. Ranges written as an exact version or `>=` are left alone.
 */
import { applyBumps, plannedBumps, readPackages } from './workspace-ranges.mjs'

/** The repository root, one level above this script. */
const root = new URL('..', import.meta.url).pathname
const bumps = plannedBumps(readPackages(root))
for (const b of bumps) console.log(`${b.from.name} ${b.field}: ${b.name} ${b.from_range} -> ${b.to_range}`)
if (!bumps.length) console.log('nothing to change')
else if (process.argv.includes('--dry')) console.log('(dry run: nothing written)')
else console.log(`${applyBumps(bumps)} file(s) rewritten`)
