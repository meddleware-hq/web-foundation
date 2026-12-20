#!/usr/bin/env node
/**
 * Fails when a package of this workspace declares a range for another package of the workspace that excludes the version in the tree.
 *
 *   node scripts/check-workspace-ranges.mjs         exit 0 when every range admits the version in the tree, 1 otherwise (one line per problem)
 *
 * This is the stale-pin gate of the frontend repository (D191): `^0.0.9` admits only 0.0.9, so after `web-utils` moves to 0.0.10 every package
 * that names it must move too, or the published package would pull the older one from the registry. Run by `repo-ci.yml` on every push.
 * `npm run bump:ranges` fixes what this reports.
 */
import { problems, readPackages } from './workspace-ranges.mjs'

/** The repository root, one level above this script. */
const root = new URL('..', import.meta.url).pathname
const found = problems(readPackages(root))
for (const line of found) console.error(line)
console.log(found.length ? `${found.length} range problem(s); run npm run bump:ranges` : 'every workspace range admits the version in the tree')
process.exit(found.length ? 1 : 0)
