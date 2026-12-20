// @vitest-environment jsdom
// UiExportButton (portable export, FU-0186): builds nothing until pressed, downloads with the given name and type, announces the result, says so when
// the content cannot be built, and passes axe.
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import * as axeMatchers from 'vitest-axe/matchers'
import UiExportButton from '../components/UiExportButton.vue'

beforeAll(() => expect.extend(axeMatchers))
afterEach(() => vi.restoreAllMocks())

/** Stand-ins for the object URL functions jsdom lacks, and a spy on the temporary link's click, so the download can be observed. */
function observeDownloads() {
  const blobs: Blob[] = []
  const names: string[] = []
  ;(URL as unknown as { createObjectURL: (b: Blob) => string }).createObjectURL = (b: Blob) => {
    blobs.push(b)
    return `blob:test/${blobs.length}`
  }
  ;(URL as unknown as { revokeObjectURL: (u: string) => void }).revokeObjectURL = () => undefined
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    names.push(this.download)
  })
  return { blobs, names }
}

const base = { label: 'Download the blob list (CSV)', filename: 'blobs.csv', mime: 'text/csv', format: 'csv' as const }

describe('UiExportButton', () => {
  it('builds nothing until it is pressed', () => {
    const build = vi.fn(() => 'a,b\n1,2\n')
    mount(UiExportButton, { props: { ...base, build } })
    expect(build).not.toHaveBeenCalled()
  })

  it('downloads the content with the given file name and type, then announces it', async () => {
    const { blobs, names } = observeDownloads()
    const w = mount(UiExportButton, { props: { ...base, build: () => 'a,b\n1,2\n' } })
    await w.find('button').trigger('click')
    expect(names).toEqual(['blobs.csv'])
    expect(blobs).toHaveLength(1)
    expect(blobs[0]!.type).toBe('text/csv;charset=utf-8')
    expect(await blobs[0]!.text()).toBe('a,b\n1,2\n')
    expect(w.find('[role="status"]').text()).toBe('Saved blobs.csv.')
  })

  it('replaces unsafe characters in the file name and keeps a Blob the caller made as it is', async () => {
    const { blobs, names } = observeDownloads()
    const own = new Blob(['{}'], { type: 'application/json' })
    const w = mount(UiExportButton, { props: { label: 'Download (JSON)', filename: '../my file?.json', mime: 'application/json', build: () => own } })
    await w.find('button').trigger('click')
    expect(names[0]).toBe('_my_file_.json')
    expect(blobs[0]).toBe(own)
  })

  it('says so, and saves nothing, when the content cannot be built', async () => {
    const { blobs } = observeDownloads()
    const w = mount(UiExportButton, {
      props: {
        ...base,
        build: () => {
          throw new Error('boom')
        },
      },
    })
    await w.find('button').trigger('click')
    expect(blobs).toHaveLength(0)
    expect(w.find('[role="status"]').text()).toBe('The file could not be made. Nothing was saved.')
  })

  it('is inert when disabled, and its status region is mounted from the start', async () => {
    const build = vi.fn(() => 'x')
    const w = mount(UiExportButton, { props: { ...base, build, disabled: true } })
    expect(w.find('[role="status"]').exists()).toBe(true)
    await w.find('button').trigger('click')
    expect(build).not.toHaveBeenCalled()
  })

  it('passes axe, before and after a press', async () => {
    observeDownloads()
    const w = mount(UiExportButton, { props: { ...base, build: () => 'x' }, attachTo: document.body })
    expect(await axe(w.element as HTMLElement)).toHaveNoViolations()
    await w.find('button').trigger('click')
    expect(await axe(w.element as HTMLElement)).toHaveNoViolations()
    w.unmount()
  })
})
