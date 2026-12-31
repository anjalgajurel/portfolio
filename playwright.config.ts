import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 4,
  reporter: 'list',
  // Uses the installed Edge so no browser download is needed; override with PW_CHANNEL.
  use: { baseURL: 'http://localhost:3125', channel: process.env.PW_CHANNEL ?? 'msedge' },
  webServer: { command: 'npx next start -p 3125', url: 'http://localhost:3125', reuseExistingServer: true },
});
