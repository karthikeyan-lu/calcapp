import { downloadCsv, downloadText } from '../src/download'

// RVW-060: the CSV download side-effect now lives in its own module and is tested
// directly here, rather than only through the Home component.
// RVW-105: a plain URL stub (not a spread of the URL constructor) and the click spy
// records whether the anchor was ATTACHED at click time, so a reverted "click a
// detached anchor" bug (RVW-048) is actually caught.
describe('download.downloadText', () => {
  it('attaches the anchor, clicks it, then revokes the object URL on the next task', () => {
    vi.useFakeTimers()
    const createUrl = vi.fn(() => 'blob:x')
    const revokeUrl = vi.fn()
    vi.stubGlobal('URL', { createObjectURL: createUrl, revokeObjectURL: revokeUrl })

    const clicks: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      // attached at click time? (RVW-105)
      clicks.push(`${this.download}|${this.href}|${document.body.contains(this)}`)
    })

    downloadCsv('amount,category,date\n', 'expenses.csv')

    expect(createUrl).toHaveBeenCalledTimes(1)
    expect(clicks).toEqual(['expenses.csv|blob:x|true'])
    // the anchor is not left in the document
    expect(document.querySelector('a[download="expenses.csv"]')).toBeNull()
    // revoked on the next task, not synchronously (RVW-048/086)
    expect(revokeUrl).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(revokeUrl).toHaveBeenCalledWith('blob:x')

    vi.useRealTimers()
  })

  it('tags the blob with the requested mime type', () => {
    vi.useFakeTimers()
    let captured: Blob | undefined
    const createUrl = vi.fn((blob: Blob) => {
      captured = blob
      return 'blob:y'
    })
    vi.stubGlobal('URL', { createObjectURL: createUrl, revokeObjectURL: vi.fn() })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    downloadText('{}', 'data.json', 'application/json')

    expect(captured).toBeDefined()
    expect(captured!.type).toBe('application/json')
    vi.runAllTimers()
    vi.useRealTimers()
  })
})
