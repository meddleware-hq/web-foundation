// The schema of src/notice.json, the footer notice's one source. Two renderers read it (@meddleware/ui CopyrightLine and the
// Link in Bio page renderer in Rust), so a missing or misspelt field must fail here, not in a consumer's footer.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The package root, found from this file. */
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
/** The parsed notice data. */
const notice = JSON.parse(readFileSync(join(root, 'src', 'notice.json'), 'utf8'))

/**
 * Assert that an object has exactly these keys, so an extra or a missing field is caught.
 * @param {object} value - the object to check
 * @param {string[]} keys - the expected keys
 * @param {string} where - the field path, for the failure message
 */
function exactKeys(value, keys, where) {
  assert.deepEqual(Object.keys(value).sort(), [...keys].sort(), `${where} keys`)
}

test('top level: version 1 and the four blocks', () => {
  exactKeys(notice, ['$comment', 'version', 'symbols', 'statements', 'entity', 'contacts'], 'notice')
  assert.equal(notice.version, 1)
})

test('symbols: every mark has a label and a document; the drawn marks have their geometry', () => {
  exactKeys(notice.symbols, ['copyright', 'copyleft', 'kopimi'], 'symbols')
  for (const [name, s] of Object.entries(notice.symbols)) {
    assert.match(s.label, /legal notice$/, `${name}.label`)
    assert.match(s.document, /^[a-z0-9.-]+\.(html|pdf)$/, `${name}.document is a file name under the legal base`)
  }
  assert.equal(notice.symbols.copyright.glyph, '©')
  for (const name of ['copyleft', 'kopimi']) {
    const s = notice.symbols[name]
    assert.equal(s.viewBox, '0 0 24 24', `${name}.viewBox`)
    assert.ok(['circle', 'path'].includes(s.outline.kind), `${name}.outline.kind`)
    exactKeys(s.letter, ['glyph', 'x', 'y', 'fontSize', 'baseline', 'mirror'], `${name}.letter`)
    assert.equal(typeof s.letter.mirror, 'boolean')
  }
  exactKeys(notice.symbols.copyleft.outline, ['kind', 'cx', 'cy', 'r'], 'copyleft.outline')
  exactKeys(notice.symbols.kopimi.outline, ['kind', 'd'], 'kopimi.outline')
})

test('statements: the three named sentences end with a full stop', () => {
  exactKeys(notice.statements, ['all', 'none', 'jam'], 'statements')
  for (const s of Object.values(notice.statements)) assert.match(s, /^[A-Z].*\.$/)
})

test('entity: the disclosure sentence carries every required particular', () => {
  const e = notice.entity
  exactKeys(e, ['tradingName', 'name', 'form', 'registeredIn', 'number', 'office', 'disclosure'], 'entity')
  // The registered name is written "Ltd", never "Limited" (the name on the register is MEDDLEWARE LTD).
  assert.match(e.name, / Ltd$/)
  assert.match(e.number, /^\d{8}$/)
  // The trading disclosure must name the registered name, the part of the UK, the number and the office.
  for (const part of [e.tradingName, e.name, e.registeredIn, e.number, e.office]) {
    assert.ok(e.disclosure.includes(part), `disclosure names "${part}"`)
  }
})

// The sites bundle this file into their pages, and their builds refuse any external host (no third-party loads), so it must hold none.
test('names no web address', () => {
  assert.doesNotMatch(readFileSync(join(root, 'src', 'notice.json'), 'utf8'), /https?:\/\//)
})

test('contacts: role addresses on the company domain', () => {
  exactKeys(notice.contacts, ['general', 'privacy', 'abuse', 'accessibility', 'complaints', 'security'], 'contacts')
  for (const [role, address] of Object.entries(notice.contacts)) {
    assert.match(address, /^[a-z]+@meddleware\.co\.uk$/, role)
  }
})
