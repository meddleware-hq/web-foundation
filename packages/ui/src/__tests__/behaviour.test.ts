// @vitest-environment jsdom
// Behaviour tests for the interactive primitives: AppTabNav keyboard roving (WAI-ARIA tabs) and
// UiDialog open/close/return-value plumbing.
import { describe, it, expect, beforeAll } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { installDialogShim } from './dialog-shim'
import AppTabNav from '../components/AppTabNav.vue'
import UiDialog from '../components/UiDialog.vue'
import CopyrightLine from '../components/CopyrightLine.vue'
import TradingDisclosure from '../components/TradingDisclosure.vue'
import notice from '@meddleware/design-tokens/notice.json'

beforeAll(installDialogShim)

// Three tabs shared by the cases below.
const TABS = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta' },
  { id: 'c', label: 'Gamma' },
]

// The tabs pattern: ids link each tab to its panel, only the selected tab is in the Tab sequence, and the arrow keys move and activate.
describe('AppTabNav (WAI-ARIA tabs)', () => {
  /**
   * A tab set mounted in the document (focus needs a real parent).
   * @param modelValue - the selected tab's id
   * @param allPanels - whether every tab's panel is in the DOM
   */
  function mountTabs(modelValue = 'a', allPanels = false) {
    return mount(AppTabNav, {
      props: { tabs: TABS, modelValue, idPrefix: 'x', allPanels, 'onUpdate:modelValue': () => {} },
      attachTo: document.body,
    })
  }

  it('links tabs to panels and exposes selection state', () => {
    const w = mountTabs('b')
    const tabs = w.findAll('[role="tab"]')
    expect(w.find('[role="tablist"]').exists()).toBe(true)
    expect(tabs[1].attributes('id')).toBe('x-tab-b')
    expect(tabs[1].attributes('aria-controls')).toBe('x-panel-b')
    // Inactive tabs' panels are not rendered, so they must not reference them.
    expect(tabs[0].attributes('aria-controls')).toBeUndefined()
    expect(tabs[2].attributes('aria-controls')).toBeUndefined()
    expect(tabs[1].attributes('aria-selected')).toBe('true')
    expect(tabs[0].attributes('aria-selected')).toBe('false')
    // Roving tabindex: only the selected tab is in the tab sequence.
    expect(tabs.map((t) => t.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
    w.unmount()
  })

  it('links every tab to its panel when all panels are mounted', () => {
    const w = mountTabs('b', true)
    expect(w.findAll('[role="tab"]').map((t) => t.attributes('aria-controls'))).toEqual([
      'x-panel-a',
      'x-panel-b',
      'x-panel-c',
    ])
    w.unmount()
  })

  it('arrow keys wrap, Home/End jump, and each move selects + focuses the tab', async () => {
    const w = mountTabs('a')
    const tabs = w.findAll('[role="tab"]')
    await tabs[0].trigger('keydown', { key: 'ArrowLeft' })
    await tabs[0].trigger('keydown', { key: 'ArrowRight' })
    await tabs[0].trigger('keydown', { key: 'End' })
    await tabs[2].trigger('keydown', { key: 'Home' })
    expect(w.emitted('update:modelValue')).toEqual([['c'], ['b'], ['c'], ['a']])
    expect(document.activeElement).toBe(tabs[0].element)
    w.unmount()
  })

  it('ignores unrelated keys', async () => {
    const w = mountTabs('a')
    await w.findAll('[role="tab"]')[0].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })
})

// The dialog's open, close and return-value plumbing, over the jsdom shim (the browser's top layer and inert background are checked in e2e).
describe('UiDialog', () => {
  it('opens as a modal when open, and is labelled by its heading', async () => {
    const w = mount(UiDialog, { props: { open: true, title: 'Connect' }, attachTo: document.body })
    await nextTick()
    const dialog = w.find('dialog')
    expect(dialog.attributes('open')).toBeDefined()
    const heading = w.find('h2')
    expect(heading.text()).toBe('Connect')
    expect(dialog.attributes('aria-labelledby')).toBe(heading.attributes('id'))
    expect(dialog.attributes('closedby')).toBe('any')
    w.unmount()
  })

  it('close(value) closes, updates v-model and emits the return value', async () => {
    const w = mount(UiDialog, {
      props: { open: true, title: 'Terms', 'onUpdate:open': (v: boolean) => w.setProps({ open: v }) },
      slots: {
        actions: ({ close }: { close: (v?: string) => void }) =>
          h('button', { type: 'button', onClick: () => close('accept') }, 'OK'),
      },
      attachTo: document.body,
    })
    await nextTick()
    await w.find('footer button').trigger('click')
    expect(w.emitted('close')).toEqual([['accept']])
    expect(w.emitted('update:open')).toEqual([[false]])
    expect(w.find('dialog').attributes('open')).toBeUndefined()
    w.unmount()
  })

  it('the close button dismisses with an empty return value', async () => {
    const w = mount(UiDialog, { props: { open: true, title: 'X' }, attachTo: document.body })
    await nextTick()
    await w.find('.mw-dialog__close').trigger('click')
    expect(w.emitted('close')).toEqual([['']])
    w.unmount()
  })

  it('non-dismissible: no close button, closedby=none, and cancel (Escape) is prevented', async () => {
    const w = mount(UiDialog, { props: { open: true, title: 'Uploading', dismissible: false }, attachTo: document.body })
    await nextTick()
    const dialog = w.find('dialog')
    expect(w.find('.mw-dialog__close').exists()).toBe(false)
    expect(dialog.attributes('closedby')).toBe('none')
    const cancel = new Event('cancel', { cancelable: true })
    dialog.element.dispatchEvent(cancel)
    expect(cancel.defaultPrevented).toBe(true)
    w.unmount()
  })

  it('fallback backdrop click (no native closedby) closes a dismissible dialog', async () => {
    const w = mount(UiDialog, { props: { open: true, title: 'X' }, attachTo: document.body })
    await nextTick()
    await w.find('dialog').trigger('click')
    expect(w.emitted('close')).toEqual([['']])
    w.unmount()
  })
})

// The wording of the notice: the named rights statements and the custom ones.
describe('CopyrightLine text', () => {
  const text = (props: Record<string, unknown>) => mount(CopyrightLine, { props: { organisationName: 'Org', year: 2026, ...props } }).text()

  it('separates the organisation from the rights statement with a space (a template condense must not eat it)', () => {
    expect(text({ rightsStatement: 'all' })).toContain('2026 Org. All rights reserved.')
    expect(text({ rightsStatement: 'jam' })).toContain('2026 Org. All jams preserved.')
    expect(text({ rightsStatement: 'none' })).toContain('2026 Org. No rights reserved.')
  })

  it('has no trailing separator when there is no statement', () => {
    expect(text({ rightsStatement: '' }).endsWith('Org.')).toBe(true)
  })

  it('names the trading name from notice.json when no organisation is given', () => {
    expect(mount(CopyrightLine, { props: { year: 2026 } }).text()).toContain('2026 Meddleware. All rights reserved.')
  })

  // The drawn marks take their geometry from notice.json, the source the Link in Bio renderer shares.
  it('draws the Kopimi and copyleft marks from the notice.json geometry', () => {
    const kopimi = mount(CopyrightLine, { props: { symbolVariant: 'kopimi' } })
    expect(kopimi.get('path').attributes('d')).toBe(notice.symbols.kopimi.outline.d)
    expect(kopimi.get('a').attributes('aria-label')).toBe(notice.symbols.kopimi.label)
    const copyleft = mount(CopyrightLine, { props: { symbolVariant: 'copyleft' } })
    expect(copyleft.get('circle').attributes('r')).toBe(String(notice.symbols.copyleft.outline.r))
    expect(copyleft.get('text').attributes('transform')).toBe('scale(-1,1)')
    expect(mount(CopyrightLine).get('a').text()).toBe('©')
  })
})

// The trading disclosure: the registered particulars and a contact address, from notice.json unless the caller replaces them.
describe('TradingDisclosure', () => {
  it('shows the registered name, where registered, the number, the office and the contact address', () => {
    const line = mount(TradingDisclosure).get('address').text()
    for (const part of ['Meddleware is a trading name of Meddleware Ltd', 'England and Wales', '17599393', '66 Paul Street, London EC2A 4NA']) {
      expect(line).toContain(part)
    }
    expect(line.endsWith('Contact: hello@meddleware.co.uk')).toBe(true)
  })

  it('takes another operator\'s sentence, and leaves the contact out when it is empty', () => {
    const line = mount(TradingDisclosure, { props: { text: 'Run by Example Ltd.', contact: '' } }).text()
    expect(line).toBe('Run by Example Ltd.')
  })
})
