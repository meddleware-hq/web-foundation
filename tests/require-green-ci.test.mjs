/**
 * Tests for the shell step of .github/workflows/require-green-ci.yml, run offline with a stand-in `gh` (FU-0361 in the workspace register): a commit that is not on
 * the default branch fails the job even with `require: false` (the callers' fallback would otherwise run the CI on the tag and release an unmerged commit), a missing
 * green run is only reported with `require: false` and fails with `require: true`, and a green run on a merged commit passes and says so in the `green` output.
 */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

/** The workflow file under test, read from the repository so the test follows every edit of it. */
const WORKFLOW = new URL('../.github/workflows/require-green-ci.yml', import.meta.url)

/**
 * The script of the `result` step: the lines under its `run: |` that are indented deeper than the key, with that indent removed. A plain text cut rather than a YAML
 * parser, because the repository has no YAML parser among its own dependencies and the shape of this one block is fixed.
 */
function stepScript () {
  const lines = readFileSync(WORKFLOW, 'utf8').split('\n')
  const at = lines.findIndex((l) => /^\s+run: \|\s*$/.test(l))
  assert.ok(at > 0, 'the workflow has a `run: |` block')
  const keyIndent = lines[at].search(/\S/)
  const body = []
  for (const line of lines.slice(at + 1)) {
    // The block ends at the first non-empty line that is not indented deeper than `run:`.
    if (line.trim() !== '' && line.search(/\S/) <= keyIndent) break
    body.push(line)
  }
  const indent = Math.min(...body.filter((l) => l.trim() !== '').map((l) => l.search(/\S/)))
  return body.map((l) => l.slice(indent)).join('\n')
}

/** A throwaway directory for the stand-in `gh` and the step's output file, removed after the tests. */
const dir = mkdtempSync(join(tmpdir(), 'require-green-ci-'))
after(() => rmSync(dir, { recursive: true, force: true }))

// The stand-in answers the three questions the step asks from the environment, so each test sets the answers it needs.
writeFileSync(join(dir, 'gh'), `#!/usr/bin/env bash
case "$2" in
  */compare/*) echo "\${STUB_RELATION}" ;;
  */actions/workflows/*) echo "\${STUB_RUNS}" ;;
  *) echo main ;;
esac
`)
chmodSync(join(dir, 'gh'), 0o755)

/** Run the step with the given answers and REQUIRE, and return its exit status, its log and what it wrote to GITHUB_OUTPUT. */
function run ({ relation, runs, require }) {
  const output = join(dir, `output-${relation}-${runs}-${require}`)
  writeFileSync(output, '')
  const result = spawnSync('bash', ['-c', stepScript()], {
    encoding: 'utf8',
    env: {
      PATH: `${dir}:${process.env.PATH}`,
      GITHUB_OUTPUT: output,
      REPO: 'example/repo',
      SHA: '0123456789abcdef0123456789abcdef01234567',
      WORKFLOW: 'ci.yml',
      REQUIRE: String(require),
      STUB_RELATION: relation,
      STUB_RUNS: String(runs)
    }
  })
  return { status: result.status, log: result.stdout + result.stderr, output: readFileSync(output, 'utf8') }
}

test('a commit on a side branch fails the job even with require: false, before the green run is looked up', () => {
  for (const relation of ['ahead', 'diverged']) {
    const r = run({ relation, runs: 1, require: false })
    assert.equal(r.status, 1, `${relation}: the job fails`)
    assert.match(r.output, /^green=false$/m)
    assert.match(r.log, /is not on main/)
  }
})

test('a merged commit with no green run is only reported with require: false', () => {
  const r = run({ relation: 'behind', runs: 0, require: false })
  assert.equal(r.status, 0)
  assert.match(r.output, /^green=false$/m)
  assert.match(r.log, /::warning::ci\.yml has no successful run/)
})

test('a merged commit with no green run fails with require: true', () => {
  const r = run({ relation: 'identical', runs: 0, require: true })
  assert.equal(r.status, 1)
  assert.match(r.log, /::error::ci\.yml has no successful run/)
})

test('a merged commit with a green run passes and reports green', () => {
  for (const relation of ['identical', 'behind']) {
    const r = run({ relation, runs: 1, require: true })
    assert.equal(r.status, 0, `${relation}: the job passes`)
    assert.match(r.output, /^green=true$/m)
  }
})
