/**
 * The workspace's dependency-range rules, shared by `check-workspace-ranges.mjs` and `bump-workspace-ranges.mjs`.
 *
 * Why it exists: a `^0.0.x` range admits exactly one version, so a package that depends on another package of this repository stays behind
 * until somebody moves its range by hand. Inside one repository that drift is avoidable: the range of every workspace package for another
 * workspace package must admit the version that is in the tree, and a script moves the ranges when a version changes (D191).
 *
 * Main exports: `readPackages`, `satisfies`, `problems`, `plannedBumps`, `applyBumps`. No dependencies: only the range forms this repository
 * uses (`^`, `~`, an exact version, `>=`) are understood, and any other form is reported as unsupported rather than guessed.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** The package.json fields that name other packages. */
export const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']

/**
 * One workspace package as read from disk.
 * @typedef {{ dir: string, file: string, json: Record<string, any>, name: string, version: string }} WorkspacePackage
 */

/**
 * Read every package under `packages/` of the given repository root.
 * @param {string} root The repository root (the directory that holds `packages/`).
 * @returns {WorkspacePackage[]} The packages, sorted by directory name.
 */
export function readPackages(root) {
  const base = join(root, 'packages')
  return readdirSync(base, { withFileTypes: true })
    // A directory without a package.json is not a package (it would be a stray folder).
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const file = join(base, entry.name, 'package.json')
      const json = JSON.parse(readFileSync(file, 'utf8'))
      return { dir: entry.name, file, json, name: json.name, version: json.version }
    })
    .sort((a, b) => a.dir.localeCompare(b.dir))
}

/**
 * Split a version into its three numbers.
 * @param {string} version A plain `x.y.z` version (no pre-release part is used in this repository).
 * @returns {[number, number, number] | null} The numbers, or null when the text is not a plain version.
 */
function parts(version) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null
}

/**
 * Compare two versions.
 * @param {number[]} a The first version.
 * @param {number[]} b The second version.
 * @returns {number} Negative when a is lower, positive when higher, 0 when equal.
 */
function compare(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}

/**
 * Whether a version satisfies one of the range forms this repository uses.
 * @param {string} version The version in the tree (`0.1.51`).
 * @param {string} range The range a dependent declares (`^0.1.51`, `~1.2.3`, `0.0.9`, `>=1.0.0`).
 * @returns {boolean | null} True or false, or null when the range form is not one of the four understood forms.
 * @example satisfies('0.0.9', '^0.0.9') // true; satisfies('0.0.10', '^0.0.9') // false: a caret on 0.0.x admits one version
 */
export function satisfies(version, range) {
  const v = parts(version)
  const m = /^(\^|~|>=)?(\d+\.\d+\.\d+)$/.exec(range.trim())
  if (!v || !m) return null
  const r = parts(m[2])
  // An exact version admits itself only.
  if (!m[1]) return compare(v, r) === 0
  if (m[1] === '>=') return compare(v, r) >= 0
  // A tilde admits patch changes of the same minor.
  if (m[1] === '~') return v[0] === r[0] && v[1] === r[1] && v[2] >= r[2]
  // A caret admits changes that keep the left-most non-zero number: ^1.2.3 is 1.x, ^0.2.3 is 0.2.x, ^0.0.3 is exactly 0.0.3.
  if (r[0] > 0) return v[0] === r[0] && compare(v, r) >= 0
  if (r[1] > 0) return v[0] === 0 && v[1] === r[1] && v[2] >= r[2]
  return compare(v, r) === 0
}

/**
 * Every place where one workspace package names another, with the range it declares.
 * @param {WorkspacePackage[]} packages The workspace packages.
 * @returns {{ from: WorkspacePackage, field: string, target: WorkspacePackage, range: string }[]} The references.
 */
export function references(packages) {
  const byName = new Map(packages.map((p) => [p.name, p]))
  const out = []
  for (const from of packages) {
    for (const field of DEPENDENCY_FIELDS) {
      for (const [name, range] of Object.entries(from.json[field] ?? {})) {
        const target = byName.get(name)
        // A package never names itself, and anything outside the workspace is not this script's business.
        if (target && target !== from) out.push({ from, field, target, range })
      }
    }
  }
  return out
}

/**
 * The problems in the workspace's ranges: a range that excludes the version in the tree, or one this script cannot read.
 * @param {WorkspacePackage[]} packages The workspace packages.
 * @returns {string[]} One line per problem (empty when every range admits the version in the tree).
 */
export function problems(packages) {
  const out = []
  for (const ref of references(packages)) {
    const ok = satisfies(ref.target.version, ref.range)
    if (ok === null) out.push(`${ref.from.name} ${ref.field}: range "${ref.range}" for ${ref.target.name} is not a form this check understands`)
    else if (!ok) out.push(`${ref.from.name} ${ref.field}: "${ref.range}" excludes ${ref.target.name} ${ref.target.version} in this tree`)
  }
  return out
}

/**
 * The range each reference should have after a version change: the same prefix, the target's current version.
 * @param {WorkspacePackage[]} packages The workspace packages.
 * @returns {{ from: WorkspacePackage, field: string, name: string, from_range: string, to_range: string }[]} The edits (empty when nothing is out of date).
 */
export function plannedBumps(packages) {
  const out = []
  for (const ref of references(packages)) {
    // Keep the prefix the file already uses (`^` everywhere today); an exact version or `>=` is left alone, because it was chosen on purpose.
    const prefix = /^(\^|~)/.exec(ref.range)?.[1]
    if (!prefix) continue
    const want = `${prefix}${ref.target.version}`
    if (want !== ref.range) out.push({ from: ref.from, field: ref.field, name: ref.target.name, from_range: ref.range, to_range: want })
  }
  return out
}

/**
 * Write planned edits into the package.json files (two-space JSON, trailing newline, key order unchanged).
 * @param {ReturnType<typeof plannedBumps>} bumps The edits from `plannedBumps`.
 * @returns {number} How many files were rewritten.
 */
export function applyBumps(bumps) {
  const touched = new Set()
  for (const b of bumps) {
    b.from.json[b.field][b.name] = b.to_range
    touched.add(b.from)
  }
  for (const pkg of touched) writeFileSync(pkg.file, `${JSON.stringify(pkg.json, null, 2)}\n`)
  return touched.size
}
