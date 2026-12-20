import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'
import base from '../../playwright.config'

// Run through `npm run test:news`, which builds .output-fixture first.
const port = 4176
export default defineConfig({
  ...base,
  testDir: '.',
  reporter: 'list',
  use: { ...base.use, baseURL: `http://localhost:${port}` },
  webServer: {
    command: `node scripts/serve.mjs ${port} .output-fixture/public`,
    port,
    cwd: fileURLToPath(new URL('../..', import.meta.url)),
  },
})
