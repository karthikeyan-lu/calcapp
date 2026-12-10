// RVW-060: the CSV download side-effect used to live inside the Home component.
// Extracted here so the component only orchestrates state and the DOM/Blob plumbing
// is one small, independently testable function.

// Trigger a browser download of `text` as `filename`. The anchor is attached before
// clicking and the object URL is revoked on the next task: some browsers start the
// download asynchronously and a synchronous revoke would abort it (RVW-048/086).
export function downloadText(text: string, filename: string, mimeType = 'text/csv'): void {
  const blob = new Blob([text], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

// DES-007 (REQ-004): download the given CSV text as `filename`.csv.
export function downloadCsv(csv: string, filename: string): void {
  downloadText(csv, filename, 'text/csv')
}
