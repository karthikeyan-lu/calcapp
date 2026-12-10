import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Node 25+ ships its own Web Storage: its empty `localStorage` hides jsdom's, so every test that
// touches localStorage fails. Turn Node's off for the tests (Node 20 does not know the option).
const nodeWebStorageOff = process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : []

// GSE-One works in `.worktrees/` (one folder per task): their tests are copies, not yours.
// But when this project IS one of those worktrees, `.worktrees/**` matches the whole
// project root and silently zeroes the report — so only exclude it from the main checkout.
const insideWorktree = process.cwd().split(/[\\/]/).includes('.worktrees')
const notYourCode = [
  ...configDefaults.exclude,
  ...(insideWorktree ? [] : ['.worktrees/**', '.gse-sandbox/**']),
]

export default defineConfig({
  plugins: [react()],
  // `npm start` / `npm run preview` serve the built app (dist/) on $PORT (default 3000)
  preview: {
    port: Number(process.env.PORT) || 3000,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: true,
    execArgv: nodeWebStorageOff,
    exclude: notYourCode,
    coverage: {
      // v8 reports only the files a test imports unless `include` names the whole
      // source tree — without it the table is empty and files are unaccounted for.
      include: ['src/**/*.{ts,tsx}'],
      exclude: notYourCode,
    },
  },
})
