import { devices } from '@playwright/test'
import base from '../playwright.config'
import { fileURLToPath } from 'node:url'

// Manual check in other engines: npx playwright install firefox webkit && npx playwright test -c tests/cross.config.ts
const use = (device: string, width: number, height: number) => ({ ...devices[device], channel: undefined, viewport: { width, height } })
export default {
  ...base,
  testDir: './e2e',
  reporter: 'list',
  use: { ...base.use, channel: undefined },
  webServer: { ...(base.webServer as object), cwd: fileURLToPath(new URL('..', import.meta.url)) } as typeof base.webServer,
  // The names keep the viewport conditions of the tests.
  projects: [
    { name: 'desktop', metadata: { engine: 'firefox' }, use: use('Desktop Firefox', 1440, 900) },
    { name: 'tablet', metadata: { engine: 'webkit' }, use: { ...use('Desktop Safari', 820, 1180), hasTouch: true } },
    { name: 'mobile', metadata: { engine: 'webkit' }, use: use('iPhone 15', 390, 844) },
  ],
}
