// @vitest-environment jsdom
// UiVersionBadge: it prints what it is given (app version, network, the on-chain package's generation, version, toolchain and id), leaves out what it is not given,
// makes the package id copyable and a link only when an explorer URL is passed, and passes axe (structure and ARIA; colour is checked by the gallery e2e).
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import * as axeMatchers from 'vitest-axe/matchers'
import UiVersionBadge from '../components/UiVersionBadge.vue'

// Register the axe matcher at runtime (vitest globals are off); its types come from ./vitest-axe.d.ts.
expect.extend(axeMatchers)
// jsdom has no canvas and logs "Not implemented" when axe probes for one: return null up front, which is what axe already gets.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext
// A fragment is not a whole page, so the page-level `region` rule does not apply.
const opts = { rules: { region: { enabled: false } } }

// A package id of the right shape, and the on-chain record the tests pass.
const ID = '0x' + 'ab'.repeat(32)
const chain = { generation: 1, version: 2, packageId: ID, toolchain: '1.85.2', explorerUrl: `https://suiscan.xyz/testnet/object/${ID}` }

describe('UiVersionBadge', () => {
  // Only the app version is required: nothing else is printed without its value.
  it('prints just the version when nothing else is given', () => {
    const w = mount(UiVersionBadge, { props: { appVersion: '0.0.59' } })
    expect(w.findAll('dt').map((t) => t.text())).toEqual(['Version'])
    expect(w.find('dd').text()).toBe('0.0.59')
  })

  // The network and the on-chain package appear when given, in the order a person reads them.
  it('prints the network and the on-chain generation, version, toolchain and id', () => {
    const w = mount(UiVersionBadge, { props: { appVersion: '0.0.59', network: 'testnet', chain } })
    expect(w.findAll('dt').map((t) => t.text())).toEqual(['Version', 'Network', 'On-chain generation', 'Package'])
    expect(w.text()).toContain('1 (version 2, built with Sui 1.85.2)')
    expect(w.text()).toContain('testnet')
  })

  // The toolchain is optional: without it the parenthesis holds the version only.
  it('leaves the toolchain out when the record has none', () => {
    const w = mount(UiVersionBadge, { props: { appVersion: '1', chain: { generation: 1, version: 1, packageId: ID } } })
    expect(w.text()).toContain('1 (version 1)')
    expect(w.text()).not.toContain('built with')
  })

  // The id is copyable always and a link only with an explorer URL.
  it('makes the package id a link only when an explorer URL is given', () => {
    const linked = mount(UiVersionBadge, { props: { appVersion: '1', chain } })
    expect(linked.find('a').attributes('href')).toBe(chain.explorerUrl)
    expect(linked.find('button').exists()).toBe(true)
    const plain = mount(UiVersionBadge, { props: { appVersion: '1', chain: { ...chain, explorerUrl: undefined } } })
    expect(plain.find('a').exists()).toBe(false)
    expect(plain.find('button').exists()).toBe(true)
  })

  // Structure and ARIA, with and without the on-chain part.
  it('has no accessibility violations', async () => {
    const full = mount(UiVersionBadge, { props: { appVersion: '0.0.59', network: 'testnet', chain } })
    expect(await axe(full.html(), opts)).toHaveNoViolations()
    const small = mount(UiVersionBadge, { props: { appVersion: '0.0.59' } })
    expect(await axe(small.html(), opts)).toHaveNoViolations()
  })
})
