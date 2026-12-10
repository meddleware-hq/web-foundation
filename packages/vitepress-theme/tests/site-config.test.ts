/**
 * Tests for the site-script configuration readers (`src/site-config.js`): the `"meddleware"` section of a site's package.json is read and validated,
 * and every reader fails closed with a message naming the key that is wrong, so a misconfigured site fails its build instead of guessing a default.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { readMeddlewareConfig, readOnchainIdsConfig, readSiteConfig } from '../src/site-config.js'
import { cleanupSites, devSite, docsSite, TempSite } from './helpers/site'

let site: TempSite
afterEach(cleanupSites)
/** A temp site whose package.json holds the given `meddleware` section. */
const make = (meddleware?: unknown) => (site = new TempSite(meddleware))
/** A deep copy, so a test can break one field of a shared configuration without changing it for the others. */
const clone = <T>(value: T): T => structuredClone(value)

describe('readSiteConfig', () => {
  it('reads the site id, the output base and the other site', () => {
    expect(readSiteConfig(make(docsSite).root)).toEqual(docsSite.site)
  })

  it('fails without a meddleware section, a site, or an other site', () => {
    // Each missing level names itself: a misconfigured site is told exactly which key to add.
    expect(() => readSiteConfig(make().root)).toThrow('"meddleware" must be an object')
    expect(() => readSiteConfig(make({}).root)).toThrow('"meddleware.site" must be an object')
    expect(() => readSiteConfig(make({ site: { id: 'docs', outBase: 'x' } }).root)).toThrow('"meddleware.site.otherSite" must be an object')
  })

  it('fails on an empty or non-string id', () => {
    const bad = clone(docsSite)
    bad.site.id = ' '
    expect(() => readSiteConfig(make(bad).root)).toThrow('"meddleware.site.id" must be a non-empty string')
    // A number is not a string either; the cast is needed to build the bad input the types forbid.
    ;(bad.site as { id: unknown }).id = 7
    expect(() => readSiteConfig(make(bad).root)).toThrow('"meddleware.site.id"')
  })

  // The output base is joined onto `docs/`, so anything that could leave it (absolute, `..`, empty segments, backslashes) is refused.
  it.each(['/abs', 'trailing/', '../up', 'a/../b', 'a//b', 'back\\slash'])('refuses the output base %j', (outBase) => {
    const bad = clone(docsSite)
    bad.site.outBase = outBase
    expect(() => readSiteConfig(make(bad).root)).toThrow('"meddleware.site.outBase" must be a relative path')
  })

  it('refuses an origin with a path or no scheme', () => {
    // The other site's origin is joined with a path later, so it must be a bare http(s) origin.
    for (const origin of ['meddleware.dev', 'https://meddleware.dev/docs', 'ftp://x']) {
      const bad = clone(docsSite)
      bad.site.otherSite.origin = origin
      expect(() => readSiteConfig(make(bad).root)).toThrow('otherSite.origin')
    }
  })

  // The origin is joined into links in the generated pages, so anything that can carry a credential is refused; and the message names the key
  // and never repeats the value (CONF lens: a rejected address may be exactly the one holding the credential).
  it.each([
    'https://user:hunter2@meddleware.dev',
    'https://meddleware.dev?key=hunter2',
    'https://meddleware.dev#hunter2',
    'https://meddleware.dev/hunter2',
    'https://meddleware.dev/',
    'http://meddleware.dev',
    'not an address hunter2',
  ])('refuses the origin %j without repeating it', (origin) => {
    const bad = clone(docsSite)
    bad.site.otherSite.origin = origin
    let message = ''
    try {
      readSiteConfig(make(bad).root)
    } catch (err) {
      message = (err as Error).message
    }
    expect(message).toContain('"meddleware.site.otherSite.origin" must be an https origin')
    expect(message).not.toContain('hunter2')
    expect(message).not.toContain('meddleware.dev')
  })

  it('accepts an https origin with a port, and plain http only for loopback', () => {
    for (const origin of ['https://docs.example.test:8443', 'http://localhost:5173', 'http://127.0.0.1:8080']) {
      const good = clone(docsSite)
      good.site.otherSite.origin = origin
      expect(readSiteConfig(make(good).root).otherSite.origin).toBe(origin)
    }
  })

  it('fails when package.json is missing or not an object', () => {
    site = new TempSite()
    site.write('package.json', '[]')
    expect(() => readMeddlewareConfig(site.root)).toThrow('is not a JSON object')
    site.write('package.json', '{')
    expect(() => readMeddlewareConfig(site.root)).toThrow('cannot read')
  })
})

describe('readOnchainIdsConfig', () => {
  it('reads required pages, other ids with their reasons, skipped directories, and the generated tree from the site', () => {
    const c = readOnchainIdsConfig(make(docsSite).root)
    expect(c.outBase).toBe('blockchain/sui/onchain')
    expect(c.skipDirs).toEqual(new Set(['api', 'wire-api']))
    expect(c.otherIds.size).toBe(0)
    expect(Object.keys(c.required)).toHaveLength(3)

    const d = readOnchainIdsConfig(make(devSite).root)
    expect(d.outBase).toBe('sui/onchain')
    expect(d.skipDirs.size).toBe(0)
    expect([...d.otherIds.values()]).toEqual(['Mysten testnet committee (aggregator)', 'independent testnet key server'])
  })

  it('needs the onchainIds section, and site.outBase to derive the generated tree', () => {
    expect(() => readOnchainIdsConfig(make({ site: docsSite.site }).root)).toThrow('"meddleware.onchainIds" must be an object')
    expect(() => readOnchainIdsConfig(make({ onchainIds: docsSite.onchainIds }).root)).toThrow('"meddleware.site" must be an object')
  })

  it('refuses a check that checks nothing: required must name a page with ids', () => {
    const bad = clone(docsSite)
    ;(bad.onchainIds as { required: unknown }).required = {}
    expect(() => readOnchainIdsConfig(make(bad).root)).toThrow('must name at least one page')
    ;(bad.onchainIds.required as Record<string, string[]>)['p.md'] = []
    expect(() => readOnchainIdsConfig(make(bad).root)).toThrow('non-empty array')
  })

  it('refuses an other id that is not 32 lower-case hex bytes or has no reason', () => {
    for (const entry of [{ id: '0x12', reason: 'r' }, { id: `0x${'A'.repeat(64)}`, reason: 'r' }, { id: `0x${'a'.repeat(64)}` }, { id: `0x${'a'.repeat(64)}`, reason: '' }]) {
      const bad = { ...clone(devSite), onchainIds: { ...clone(devSite.onchainIds), otherIds: [entry] } }
      expect(() => readOnchainIdsConfig(make(bad).root)).toThrow('otherIds[0]')
    }
  })

  it('refuses a skipped directory that is a path', () => {
    const bad = clone(docsSite)
    bad.onchainIds.skipDirs = ['a/b']
    expect(() => readOnchainIdsConfig(make(bad).root)).toThrow('is a directory name, not a path')
  })
})
