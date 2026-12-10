import '@testing-library/jest-dom'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
  // RVW-025: restoreAllMocks does not undo vi.stubGlobal — without this a stub
  // installed by one test leaks into the next.
  vi.unstubAllGlobals()
})