import { defineConfig } from '@playwright/test'

// Provjerava izgrađen sajt, ne razvojni server.
export default defineConfig({
  testDir: 'testovi',
  timeout: 45_000,
  workers: 4,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4661', channel: 'chrome' },
  webServer: { command: 'pnpm preview', url: 'http://localhost:4661', reuseExistingServer: true },
  projects: [
    { name: 'telefon', use: { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true } },
    { name: 'racunar', use: { viewport: { width: 1440, height: 820 } } },
  ],
})
