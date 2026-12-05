// @vitest-environment jsdom
// axe over the original set of components: the layout shell, navigation, dialog and the primitives that existed before the 0.1.x refresh
// (a11y-primitives.test.ts covers the newer ones). Structure and ARIA only: jsdom has no layout, so colour contrast is checked in a real
// browser by the gallery e2e.
import { describe, it, expect, beforeAll, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import * as axeMatchers from 'vitest-axe/matchers'
import { installDialogShim } from './dialog-shim'

// Runtime registration (vitest globals are off, so register explicitly).
// The matcher's TYPE augmentation lives in ./vitest-axe.d.ts.
expect.extend(axeMatchers)

// jsdom has no canvas: axe-core probes getContext() during some checks, and jsdom logs
// "Not implemented" before returning null. Return null up front — the same result axe already
// gets — so the noise goes away without changing what is tested.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext

// Component fragments are not full pages, so page-level landmark rules
// (region/landmark) don't apply — disable them for isolated component tests.
const opts = { rules: { region: { enabled: false } } }
// (axe's other rules stay on, including the ones for names, roles, labels and landmarks inside a component.)
import CopyrightLine from '../components/CopyrightLine.vue'
import TradingDisclosure from '../components/TradingDisclosure.vue'
import UiButton from '../components/UiButton.vue'
import SidebarItem from '../components/SidebarItem.vue'
import SidebarGroup from '../components/SidebarGroup.vue'
import AppHeader from '../components/AppHeader.vue'
import AppFooter from '../components/AppFooter.vue'
import AppSidebar from '../components/AppSidebar.vue'
import AppTabNav from '../components/AppTabNav.vue'
import UiTabPanel from '../components/UiTabPanel.vue'
import ColorModeControl from '../components/ColorModeControl.vue'
import UiDialog from '../components/UiDialog.vue'
import UiSegmentedControl from '../components/UiSegmentedControl.vue'
import UiFormField from '../components/UiFormField.vue'
import UiSelect from '../components/UiSelect.vue'
import UiStatGrid from '../components/UiStatGrid.vue'
import UiStatRow from '../components/UiStatRow.vue'
import UiStatusBar from '../components/UiStatusBar.vue'
import UiToolbar from '../components/UiToolbar.vue'
import UiPanel from '../components/UiPanel.vue'
import UiCard from '../components/UiCard.vue'
import UiActivityFeed from '../components/UiActivityFeed.vue'
import UiActivityItem from '../components/UiActivityItem.vue'
import CopyableAddress from '../components/CopyableAddress.vue'
import ExplorerLink from '../components/ExplorerLink.vue'
import StatusWidget from '../components/StatusWidget.vue'
import UiBadge from '../components/UiBadge.vue'
import UiDataTable from '../components/UiDataTable.vue'
import UiFieldHint from '../components/UiFieldHint.vue'
import UiNotice from '../components/UiNotice.vue'
import UiStatusDot from '../components/UiStatusDot.vue'
import UiStepper from '../components/UiStepper.vue'
import UiToolIntro from '../components/UiToolIntro.vue'
import UiToolbarButton from '../components/UiToolbarButton.vue'

// jsdom has no <dialog> modality; the shim models the parts UiDialog uses so it can be rendered here.
beforeAll(installDialogShim)

/**
 * Fail the test if axe finds a WCAG violation in some markup.
 * @param html - the rendered HTML to check
 */
async function expectNoViolations(html: string): Promise<void> {
  expect(await axe(html, opts)).toHaveNoViolations()
}

// Accessibility smoke tests: render representative components and assert axe
// finds no WCAG violations in the rendered markup.
describe('accessibility (axe)', () => {
  // Each case renders one component in the states that change its markup, then hands the HTML to axe.
  // axe finds structural faults (names, roles, labels, nesting); a clean result here is necessary, not sufficient (the gallery e2e adds colour).
  it('CopyrightLine has no violations', async () => {
    const wrapper = mount(CopyrightLine, {
      props: { organisationName: 'Meddleware', symbolVariant: 'kopimi' },
    })
    await expectNoViolations(wrapper.html())
  })

  it('TradingDisclosure has no violations', async () => {
    await expectNoViolations(mount(TradingDisclosure).html())
  })

  it('UiButton has no violations', async () => {
    const wrapper = mount(UiButton, { slots: { default: 'Click me' } })
    await expectNoViolations(wrapper.html())
  })

  it('SidebarItem has no violations', async () => {
    const wrapper = mount(SidebarItem, { props: { label: 'Treasury', icon: '🏛' } })
    await expectNoViolations(wrapper.html())
  })

  it('SidebarGroup (fieldset + legend) has no violations', async () => {
    const wrapper = mount(SidebarGroup, {
      props: { label: 'Blockchain' },
      slots: { default: () => [h(SidebarItem, { label: 'Sui' }), h(SidebarItem, { label: 'Walrus' })] },
    })
    await expectNoViolations(wrapper.html())
  })

  it('AppHeader / AppFooter / AppSidebar shells have no violations', async () => {
    const header = mount(AppHeader, {
      slots: { brand: '<a href="/">Meddleware</a>', actions: '<button type="button">Connect</button>' },
    })
    const footer = mount(AppFooter, {
      props: { docsUrl: 'https://docs.example', devUrl: 'https://dev.example' },
      slots: { start: '<small>© Meddleware</small>' },
    })
    const sidebar = mount(AppSidebar, {
      slots: { default: () => h(SidebarItem, { label: 'Treasury' }), foot: '<p>No wallet connected</p>' },
    })
    await expectNoViolations(header.html() + sidebar.html() + footer.html())
  })

  it('AppTabNav + UiTabPanel (ARIA tabs) have no violations', async () => {
    const tabs = mount(AppTabNav, {
      props: {
        tabs: [
          { id: 'a', label: 'Alpha' },
          { id: 'b', label: 'Beta' },
        ],
        modelValue: 'a',
        idPrefix: 't',
        ariaLabel: 'Sections',
      },
    })
    const panel = mount(UiTabPanel, { props: { idPrefix: 't', tab: 'a' }, slots: { default: '<p>Alpha content</p>' } })
    await expectNoViolations(tabs.html() + panel.html())
  })

  it('ColorModeControl (fieldset + legend) has no violations', async () => {
    const wrapper = mount(ColorModeControl, { props: { modelValue: 'dark' } })
    await expectNoViolations(wrapper.html())
  })

  it('ColorModeControl offers storage only when bound, as a labelled, unticked box (L-PECR-2)', async () => {
    expect(mount(ColorModeControl, { props: { modelValue: 'dark' } }).find('input[type="checkbox"]').exists()).toBe(false)
    const wrapper = mount(ColorModeControl, { props: { modelValue: 'dark', remember: false } })
    const box = wrapper.get('input[type="checkbox"]')
    expect((box.element as HTMLInputElement).checked).toBe(false)
    expect(box.element.closest('label')?.textContent?.trim()).toBe('Remember on this device')
    await box.setValue(true)
    expect(wrapper.emitted('update:remember')).toEqual([[true]])
    await expectNoViolations(wrapper.html())
  })

  it('UiDialog (open) has no violations', async () => {
    const wrapper = mount(UiDialog, {
      props: { open: true, title: 'Before you deploy' },
      slots: { default: '<p>Terms apply.</p>', actions: '<button type="button">Continue</button>' },
      attachTo: document.body,
    })
    await expectNoViolations(wrapper.html())
    wrapper.unmount()
  })

  it('UiSegmentedControl (radio group) has no violations', async () => {
    const wrapper = mount(UiSegmentedControl, {
      props: {
        options: [
          { id: 'x', label: 'X' },
          { id: 'y', label: 'Y' },
        ],
        modelValue: 'x',
        ariaLabel: 'Mode',
      },
    })
    await expectNoViolations(wrapper.html())
  })

  it('UiFormField with input, and UiSelect, have no violations', async () => {
    const field = mount(UiFormField, {
      props: { id: 'name', label: 'Token name', hint: 'Shown in wallets' },
      slots: { default: (p: { attrs: Record<string, unknown> }) => h('input', { type: 'text', ...p.attrs }) },
    })
    const select = mount(UiSelect, {
      attrs: { 'aria-label': 'Network' },
      slots: { default: () => [h('option', { value: 'testnet' }, 'Testnet')] },
    })
    await expectNoViolations(field.html() + select.html())
  })

  it('UiStatGrid / UiStatRow (description list) have no violations', async () => {
    const wrapper = mount(UiStatGrid, {
      slots: { default: () => [h(UiStatRow, { label: 'Balance' }, () => '12 SUI'), h(UiStatRow, { label: 'Gates' }, () => '3')] },
    })
    await expectNoViolations(wrapper.html())
  })

  it('UiStatusBar and UiToolbar have no violations', async () => {
    const bar = mount(UiStatusBar, { props: { network: 'testnet', healthy: false, epoch: 42, lastRefresh: null } })
    const toolbar = mount(UiToolbar, { props: { actions: [{ id: 'home', label: 'Home' }] } })
    await expectNoViolations(toolbar.html() + bar.html())
  })

  it('UiPanel, UiCard and the activity feed have no violations', async () => {
    const panel = mount(UiPanel, {
      props: { title: 'Recent activity' },
      slots: { default: () => h(UiActivityFeed, () => [h(UiActivityItem, { type: 'Minted', time: 'ckpt 1' })]) },
    })
    const card = mount(UiCard, { props: { title: 'Gate' }, slots: { default: '<p>Body</p>', footer: '<p>Foot</p>' } })
    await expectNoViolations(panel.html() + card.html())
  })

  // The components below were not covered before; every component in src/components is mounted here.
  it('CopyableAddress and ExplorerLink have no violations', async () => {
    const address = `0x${'ab'.repeat(32)}`
    const copyable = mount(CopyableAddress, { props: { address } })
    const link = mount(ExplorerLink, { props: { href: 'https://suiscan.xyz/mainnet/account/0x1', value: address } })
    await expectNoViolations(copyable.html() + link.html())
  })

  it('StatusWidget has no violations while checking', async () => {
    vi.stubGlobal('fetch', () => new Promise(() => {})) // never answers: the initial state is what is checked
    try {
      const wrapper = mount(StatusWidget)
      await expectNoViolations(wrapper.html())
      wrapper.unmount()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('UiBadge, UiStatusDot, UiNotice and UiToolIntro have no violations', async () => {
    const html = [
      mount(UiBadge, { props: { variant: 'active' }, slots: { default: 'Active' } }).html(),
      mount(UiStatusDot, { props: { status: 'warn' } }).html(),
      mount(UiNotice, { props: { type: 'error' }, slots: { default: 'Something failed' } }).html(),
      mount(UiNotice, { props: { type: 'ok' }, slots: { default: 'Saved' } }).html(),
      mount(UiToolIntro, { slots: { default: 'Deploy a token.' } }).html(),
    ].join('')
    await expectNoViolations(html)
  })

  it('UiDataTable (with rows and empty) and UiToolbarButton have no violations', async () => {
    const rows = mount(UiDataTable, {
      slots: { head: '<th scope="col">Name</th>', default: '<tr><td>Alpha</td></tr>' },
    })
    const empty = mount(UiDataTable, { props: { empty: 'Nothing yet' }, slots: { head: '<th scope="col">Name</th>' } })
    const button = mount(UiToolbarButton, { slots: { default: 'Refresh' } })
    await expectNoViolations(rows.html() + empty.html() + button.html())
  })

  it('UiFieldHint and UiStepper have no violations', async () => {
    const hint = mount(UiFieldHint, { props: { fieldId: 'f1' }, slots: { default: 'Explains the field.' } })
    const stepper = mount(UiStepper, {
      props: {
        steps: [
          { id: 'a', label: 'Details' },
          { id: 'b', label: 'Review' },
          { id: 'c', label: 'Deploy' },
        ],
        modelValue: 1,
      },
    })
    await expectNoViolations(hint.html() + stepper.html())
  })
})
